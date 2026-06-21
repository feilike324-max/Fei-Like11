export interface FlowWorkflow {
  id: string;
  name: string;
  description: string;
  trigger: string;
  status: 'active' | 'draft';
  actions: string[];
  createdAt: string;
  updatedAt: string;
}

export const INITIAL_FLOWS_DATA: FlowWorkflow[] = [
  {
    id: "flow_1",
    name: "Abandoned Checkout Recovery",
    description: "Send personalized reminder email with discount code 1 hour after checkout abandonment",
    trigger: "checkout:abandoned",
    status: "active",
    actions: ["Send Recovery Email", "Generate coupon_10%"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "flow_2",
    name: "VIP Welcome Sequence",
    description: "Greet clients automatically when spent total hits 500 EUR",
    trigger: "customer:vip_qualified",
    status: "draft",
    actions: ["Send VIP email invitation", "Apply user badge: VIP"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];
