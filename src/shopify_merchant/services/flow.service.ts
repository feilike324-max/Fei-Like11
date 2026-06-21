import { FlowWorkflow, INITIAL_FLOWS_DATA } from '../database/flows';

export class FlowService {
  static getFlows(): FlowWorkflow[] {
    const saved = localStorage.getItem('shopify_local_flow_workflows');
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    return INITIAL_FLOWS_DATA;
  }

  static saveFlows(flows: FlowWorkflow[]): void {
    localStorage.setItem('shopify_local_flow_workflows', JSON.stringify(flows));
  }
}
