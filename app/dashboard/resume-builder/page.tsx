'use client';
import { Suspense } from 'react';
import ResumeBuilderInner from './ResumeBuilderInner';

export default function ResumeBuilderPage() {
  return (
    <Suspense fallback={
      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', background:'#0f0e17' }}>
        <div style={{ textAlign:'center' }}>
          <div style={{ width:40, height:40, border:'3px solid rgba(200,169,81,0.2)', borderTopColor:'var(--accent-primary)', borderRadius:'50%', animation:'spin 0.8s linear infinite', margin:'0 auto 16px' }} />
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
          <p style={{ color:'rgba(34,36,38,0.5)', fontFamily:'DM Sans,sans-serif', fontSize:14 }}>Loading builder...</p>
        </div>
      </div>
    }>
      <ResumeBuilderInner />
    </Suspense>
  );
}