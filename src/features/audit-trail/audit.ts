import type { AuditEntry } from '@/types/settlement';
export const makeAudit=(caseId:string,text:string):AuditEntry=>({id:`A-${Date.now()}`,caseId,text,time:new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})+' WIB'});
