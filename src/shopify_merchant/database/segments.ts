import { Segment } from '../types';

export const INITIAL_SEGMENTS: Segment[] = [
  {
    id: "seg_1",
    name: "VIP Members",
    query: "totalSpent >= 500",
    memberCount: 15
  },
  {
    id: "seg_2",
    name: "Newsletter Subscribers",
    query: "tags CONTAINS 'Newsletter'",
    memberCount: 120
  },
  {
    id: "seg_3",
    name: "Abandoned Checkouts",
    query: "tags CONTAINS 'Abandoned Checkout'",
    memberCount: 8
  }
];
