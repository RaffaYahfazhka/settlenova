'use server';
export async function recordDecision(caseId:string,decision:string){return {ok:true,caseId,decision,backend:'simulation'};}
