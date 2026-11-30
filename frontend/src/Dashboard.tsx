import React from 'react';

type Movement={id:string;date:string;amount:number;document:string;boxId:string};
type Box={id:string;number:number;status:'open'|'closed'};
interface DashboardProps{movements:Movement[];boxes:Box[]}

const money=(c:number)=>new Intl.NumberFormat('es-PE',{style:'currency',currency:'PEN'}).format(c/100);
const compact=(c:number)=>`S/ ${(c/100).toLocaleString('es-PE',{maximumFractionDigits:0})}`;
const DOC_LABELS:Record<string,string>={factura:'Factura',boleta:'Boleta',honorarios:'Honorarios',recibo:'Recibo'};
const COLORS=['#0ea5e9','#2ecc71','#f59e0b','#8b5cf6'];

export function Dashboard({movements,boxes}:DashboardProps){
  const now=new Date();
  const dow=now.getDay();
  const monday=new Date(now);
  monday.setDate(now.getDate()-(dow===0?6:dow-1));
  monday.setHours(0,0,0,0);
  const fmt=(d:Date)=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const today=fmt(now);
  const weekStart=fmt(monday);
  const weekEnd=fmt(new Date(monday.getTime()+6*86400000));

  const weekDays=['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];
  const weeklyData=weekDays.map((day,i)=>{
    const d=new Date(monday);d.setDate(monday.getDate()+i);
    const ds=fmt(d);
    const total=movements.filter(m=>m.date===ds).reduce((s,m)=>s+m.amount,0);
    return{day,total,isToday:ds===today};
  });
  const maxDay=Math.max(...weeklyData.map(d=>d.total),1);
  const weekTotal=weeklyData.reduce((s,d)=>s+d.total,0);

  const byType=['factura','boleta','honorarios','recibo'].map((type,i)=>({
    type,label:DOC_LABELS[type],
    total:movements.filter(m=>m.document===type).reduce((s,m)=>s+m.amount,0),
    color:COLORS[i],
  })).filter(d=>d.total>0);
  const typeTotal=byType.reduce((s,d)=>s+d.total,0)||1;

  const segments=byType.map(d=>({...d,pct:d.total/typeTotal}));

  const totalSpent=movements.reduce((s,m)=>s+m.amount,0);
  const openBoxes=boxes.filter(b=>b.status==='open').length;

  return(
    <div className="dashboard">
      <div className="page-heading">
        <div>
          <div className="eyebrow">ESTADÍSTICAS</div>
          <h1>Resumen general</h1>
          <p>Gastos por semana y distribución por tipo de documento.</p>
        </div>
      </div>

      <div className="dash-kpis">
        <div className="dash-kpi">
          <small>Total histórico</small>
          <strong>{money(totalSpent)}</strong>
        </div>
        <div className="dash-kpi accent">
          <small>Esta semana · {weekStart} al {weekEnd}</small>
          <strong>{money(weekTotal)}</strong>
        </div>
        <div className="dash-kpi">
          <small>Gastos registrados</small>
          <strong>{movements.length}</strong>
        </div>
        <div className="dash-kpi">
          <small>Cajas abiertas</small>
          <strong>{openBoxes}</strong>
        </div>
      </div>

      <div className="dash-charts">
        <div className="dash-panel">
          <div className="dash-panel-head">
            <h2>Gastos por día &mdash; semana actual</h2>
            <small>Lunes a domingo · {weekStart} al {weekEnd}</small>
          </div>
          <div className="dash-bars">
            {weeklyData.map(d=>(
              <div key={d.day} className={`dash-bar-col${d.isToday?' today':''}`}>
                <div className="dash-bar-track">
                  {d.total>0&&<div className={`dash-bar-fill${d.isToday?' today':''}`} style={{height:`${Math.max((d.total/maxDay)*100,3)}%`}}/>}
                </div>
                {d.total>0&&<span className="dash-bar-amt">{compact(d.total)}</span>}
                <span className="dash-day-label">{d.day}</span>
              </div>
            ))}
          </div>
          {weeklyData.every(d=>d.total===0)&&<div className="dash-empty">Sin gastos esta semana.</div>}
        </div>

        <div className="dash-panel">
          <div className="dash-panel-head">
            <h2>Por tipo de recibo</h2>
            <small>Distribución acumulada · todos los gastos</small>
          </div>
          {byType.length===0
            ?<div className="dash-empty">Sin gastos registrados.</div>
            :<div className="dash-hbars">
              {segments.map((seg,i)=>(
                <div key={i} className="dash-hbar-row">
                  <span className="dash-hbar-label">
                    <span className="dash-hbar-dot" style={{background:seg.color}}/>
                    {seg.label}
                  </span>
                  <div className="dash-hbar-bg">
                    <div className="dash-hbar-fill" style={{width:`${seg.pct*100}%`,background:seg.color}}/>
                  </div>
                  <span className="dash-hbar-pct">{Math.round(seg.pct*100)}%</span>
                  <span className="dash-hbar-val">{money(seg.total)}</span>
                </div>
              ))}
            </div>
          }
        </div>
      </div>
    </div>
  );
}
