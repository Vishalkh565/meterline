'use client';
export default function ErrorPage({reset}:{error:Error;reset:()=>void}){return<main className="wrap"><section className="card"><p className="eyebrow">Error</p><h1>Something went wrong</h1><p>The calculator maths is deterministic and local — reloading usually fixes this.</p><button onClick={reset}>Try again</button></section></main>}
