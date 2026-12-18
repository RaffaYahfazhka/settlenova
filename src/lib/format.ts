export const idr=(n:number)=>'Rp'+n.toLocaleString('id-ID');
export const age=(m:number)=>m<60?`${m} mnt`:`${Math.floor(m/60)} jam ${m%60?`${m%60} mnt`:''}`.trim();
