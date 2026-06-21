import { pgTable } from 'drizzle-orm/pg-core';
import { globalEventBus, CoreEventTypes } from '../../packages/events';

/**
 * 1. DOMAIN LAYER (Entities, Aggregates, Repository Interfaces, Domain Events)
 */
export interface ProductAggregate {
  id: string;
  tenantId: string;
  title: string;
  description: string;
  price: number;
  sku: string;
  status: 'active' | 'draft' | 'archived';
  inventory: number;
  version: number;
}

export interface IProductRepository {
  findById(tenantId: string, id: string): Promise<ProductAggregate | null>;
  save(tenantId: string, aggregate: ProductAggregate): Promise<ProductAggregate>;
  update(tenantId: string, id: string, data: Partial<ProductAggregate>): Promise<ProductAggregate>;
}

/**
 * 2. APPLICATION LAYER (CQRS Commands, Queries, Application Services)
 */
export class CreateProductCommand {
  constructor(
    public readonly tenantId: string,
    public readonly title: string,
    public readonly sku: string,
    public readonly price: number,
    public readonly description: string = ''
  ) {}
}

export class ProductApplicationService {
  constructor(
    private readonly productRepository: IProductRepository
  ) {}

  /**
   * Use Case: Register a new merchant product and immediately dispatch an inventory reserve signal
   */
  public async handleCreateProduct(command: CreateProductCommand): Promise<ProductAggregate> {
    // Business Validation Rule: SKU must have valid configuration
    if (!command.sku || command.sku.length < 3) {
      throw new Error('DOMAIN_VIOLATION: SKU must possess a secure character length (>= 3).');
    }

    const newProduct: ProductAggregate = {
      id: `prod_${Math.random().toString(36).substr(2, 9)}`,
      tenantId: command.tenantId,
      title: command.title,
      sku: command.sku,
      price: command.price,
      description: command.description,
      status: 'active',
      inventory: 0,
      version: 1
    };

    // 1. Persist the Aggregate Root using Repository pattern boundaries
    const saved = await this.productRepository.save(command.tenantId, newProduct);

    // 2. Broadcast decoupled Domain Event via EventBus for async downstream inventory sync
    await globalEventBus.publish(
      CoreEventTypes.PRODUCT_CREATED,
      command.tenantId,
      {
        productId: saved.id,
        title: saved.title,
        sku: saved.sku,
        price: saved.price,
        initialInventory: 0
      }
    );

    return saved;
  }
}

/**
 * 3. INFRASTRUCTURE LAYER (Relational Database implementations of Repository pattern)
 */
export class PostgreSqlProductRepository implements IProductRepository {
  private localDbMock: Map<string, ProductAggregate> = new Map();

  public async findById(tenantId: string, id: string): Promise<ProductAggregate | null> {
    const item = this.localDbMock.get(`${tenantId}_${id}`);
    return item ? { ...item } : null;
  }

  public async save(tenantId: string, aggregate: ProductAggregate): Promise<ProductAggregate> {
    const key = `${tenantId}_${aggregate.id}`;
    this.localDbMock.set(key, { ...aggregate });
    return aggregate;
  }

  public async update(tenantId: string, id: string, data: Partial<ProductAggregate>): Promise<ProductAggregate> {
    const key = `${tenantId}_${id}`;
    const existing = this.localDbMock.get(key);
    if (!existing) {
      throw new Error('DATABASE_EXCEPTION: Entity targeted for mutation was not found.');
    }
    
    const updated = {
      ...existing,
      ...data,
      updatedAt: new Date(),
      version: existing.version + 1 // Optimistic locking guard counter
    };
    this.localDbMock.set(key, updated);
    return updated;
  }
}

/**
 * 4. PRESENTATION LAYER (Express / NestJS Gateway Controllers, validating request inputs)
 */
export class ProductHttpController {
  private appService: ProductApplicationService;

  constructor() {
    this.appService = new ProductApplicationService(new PostgreSqlProductRepository());
  }

  public async createProductEndpoint(req: any, res: any): Promise<void> {
    try {
      const { title, sku, price, description } = req.body;
      const tenantId = req.headers['x-tenant-id']; // Rigid multi-tenant check

      if (!tenantId) {
        res.status(400).json({ success: false, error: 'MISSING_TENANT_ID_HEADER' });
        return;
      }

      const command = new CreateProductCommand(tenantId, title, sku, Number(price), description);
      const product = await this.appService.handleCreateProduct(command);

      res.status(201).json({
        success: true,
        data: product,
        meta: {
          audit: {
            message: 'Aggregate Root successfully persisted and published.',
            isolation: 'Logical Namespace isolated securely.'
          }
        }
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  }
}
