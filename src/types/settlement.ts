export type SettlementStatus='matched'|'review'|'problem'|'approved'|'rejected'|'proof_requested';
export type Method='QRIS'|'Transfer bank'|'E-wallet';
export interface SettlementCase{id:string;method:Method;amountIdr:number;expectedIdr:number;usdc:number;status:SettlementStatus;ageMin:number;owner:string;nextAction:string;confidence:number;reason:string;proofRef:string;sep24Id:string;txHash:string;senderMasked:string;time:string}
export interface AuditEntry{id:string;caseId:string;text:string;time:string}
