# Prepara una pista per al joc: en tria el tros, el tanca en bucle sense tall, l'adapta a un mòbil i l'iguala de volum
# python3 -I tools/pista.py feina.json sortida/   (llista de {p: fitxer, n: nom, mode?: 'sencera', de?, a?, min?, max?, calma?, niv?, kbps?})
# Cal OPENBLAS_NUM_THREADS=1, o els quatre processos es trepitgen. El fitxer de sortida porta un segon més del començament.
import sys,os,json,subprocess,numpy as np
from concurrent.futures import ProcessPoolExecutor
from scipy.signal import butter,sosfiltfilt,sosfilt,bilinear,lfilter
SR=44100;H=1024;N=4096
OBJ=-19.0    # volum de totes, tal com se sent en un mòbil
DEST=sys.argv[2] if len(sys.argv)>2 else '.'
def carrega(p):
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-map','0:a:0','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True)
    return np.frombuffer(r.stdout,dtype='<f4').reshape(-1,2).astype('f4')
def prestatge(x,f,g):   # un prestatge de greus
    A=10**(g/40);w=2*np.pi*f/SR;c=np.cos(w);al=np.sin(w)/2*np.sqrt(2);q=2*np.sqrt(A)*al
    b=np.array([A*((A+1)-(A-1)*c+q),2*A*((A-1)-(A+1)*c),A*((A+1)-(A-1)*c-q)]);a=np.array([(A+1)+(A-1)*c+q,-2*((A-1)+(A+1)*c),(A+1)+(A-1)*c-q])
    return lfilter(b/a[0],a/a[0],x,axis=0)
MOB=butter(2,300,'high',fs=SR,output='sos'); KW=butter(2,60,'high',fs=SR,output='sos')
def fort(x,sos):      # volum mitjà amb porta, com el LUFS
    y=sosfilt(sos,x,axis=0); w=int(SR*.4); e=np.add.reduceat((y**2).sum(1),np.arange(0,len(y)-w+1,w//2))/(w//2)
    L=10*np.log10(e+1e-12); L=L[L>L.max()-35]; m=10*np.log10(np.mean(10**(L/10))); L=L[L>m-10]; return 10*np.log10(np.mean(10**(L/10)))
def trets(m):
    n=(len(m)-N)//H; w=np.hanning(N).astype('f4'); f=np.fft.rfftfreq(N,1/SR); ban=np.geomspace(60,9000,41); M=np.zeros((n,40),'f4'); C=np.zeros((n,12),'f4'); E=np.zeros(n)
    Q=(np.round(12*np.log2(np.maximum(f,1)/440))%12).astype(int); ok=(f>110)&(f<2000); mob=1/(1+(300/np.maximum(f,1))**4)
    idx=[np.where((f>=ban[i])&(f<max(ban[i+1],ban[i]+12)))[0] for i in range(40)]
    for a in range(0,n,1000):
        k=np.arange(a,min(n,a+1000)); X=np.abs(np.fft.rfft(m[k[:,None]*H+np.arange(N)[None]]*w,axis=1)).astype('f4')
        for i in range(40): M[k,i]=X[:,idx[i]].mean(1)
        for q in range(12): C[k,q]=X[:,ok&(Q==q)].sum(1)
        E[k]=10*np.log10(((X**2)*mob).sum(1)+1e-9)
    return M,C,E
def fes(j):
    try:
        x=carrega(j['p']); m=x.mean(1); M,C,E=trets(m); fps=SR/H; viu=np.where(E>E.max()-45)[0]; i0,i1=viu[0],viu[-1]
        info={}
        if j.get('mode')=='sencera':
            a=int(i0*H) if i0>3 else 0; b=min(len(x),int((i1+3)*H)); y=x[a:b].copy(); T=len(y); cf=int(.012*SR); g=np.linspace(0,1,cf)[:,None]; y[:cf]*=g; y[-cf:]*=g[::-1]; sim=1; ini=a/SR
        else:
            Lm=np.log1p(200*M/(np.percentile(M,99)+1e-9)); fl=np.r_[0,np.maximum(0,np.diff(Lm,axis=0)).sum(1)]
            F=np.hstack([(Lm-Lm.mean(0))/(Lm.std()+1e-6),2.2*(C/(C.sum(1,keepdims=True)+1e-9)-1/12)/.08/3]); F/=np.linalg.norm(F,axis=1,keepdims=True)+1e-9
            W=int(5*fps); lo=max(i0,int(j.get('de',0)*fps)); hi=min(i1,int(j.get('a',1e6)*fps)); mn,mx=j.get('min',58),j.get('max',96); mx=min(mx,(hi-lo)/fps-5.5); best=(-9,)
            cE=np.r_[0,np.cumsum(E)]; loc=np.array([fl[max(0,i-4):i+5].max() for i in range(len(fl))]); cop=(fl>=loc-1e-9)&(fl>np.percentile(fl,80))
            top=np.percentile(E,92); cS=np.r_[0,np.cumsum(E**2)]
            for lag in range(int(mn*fps),int(mx*fps)):
                s=(F[lo:hi-lag]*F[lo+lag:hi]).sum(1); c=np.r_[0,np.cumsum(s)]; k=len(s)-W
                if k<=0: continue
                sm=(c[W:W+k]-c[:k])/W; t=np.arange(lo,lo+k); me=(cE[t+lag]-cE[t])/lag; sd=np.sqrt(np.maximum(0,(cS[t+lag]-cS[t])/lag-me**2))
                sc=sm+.014*np.minimum(0,me-top)*(0.4 if j.get('calma') else 1)-.012*sd; sc=np.where(cop[lo:lo+k],sc,-9); z=int(np.argmax(sc))
                if sc[z]>best[0]: best=(float(sc[z]),int(t[z]),lag,float(sm[z]))
            _,t0,lag,sim=best
            # al detall: on és el cop, i a quantes mostres de distància torna a venir
            a=t0*H+N//2; w=int(.05*SR); e=np.abs(np.convolve(m[a-w:a+w],np.ones(200)/200,'same')); a=a-w+int(np.argmax(np.diff(e,prepend=e[0])))-int(.004*SR); a=max(a,int(.5*SR))
            T=lag*H; R=int(.05*SR); q=m[a:a+2*SR]; z=m[a+T-R:a+T+R+2*SR]
            fq=np.fft.rfft(z,len(z)+len(q)); co=np.fft.irfft(fq*np.conj(np.fft.rfft(q,len(z)+len(q))))[:2*R]; nz=np.sqrt(np.convolve(z**2,np.ones(len(q)),'valid')[:2*R]+1e-9)*np.sqrt((q**2).sum()+1e-9); co=co[:len(nz)]/nz; T=T-R+int(np.argmax(co)); info['corr']=round(float(co.max()),2)
            cf=int((.03 if co.max()>.8 else .18)*SR); cf=min(cf,a); y=x[a:a+T].copy(); u=np.linspace(0,np.pi/2,cf)[:,None]; y[-cf:]=x[a+T-cf:a+T]*np.cos(u)+x[a-cf:a]*np.sin(u); ini=a/SR
        y=y.astype(float); y3=np.vstack([y,y,y]); y3=sosfilt(KW,y3,axis=0)[T:2*T+SR]   # en cercle, perquè el filtre tampoc faci tall
        l0=fort(y3,MOB)-fort(y3,KW); g=0
        while l0<-7.5 and g>-12:
            g-=2; z=np.vstack([y,y]); z=sosfilt(KW,prestatge(z,190,g),axis=0)[T:]; l0=fort(z,MOB)-fort(z,KW)
        y3=np.vstack([y]*3); y3=sosfilt(KW,prestatge(y3,190,g) if g else y3,axis=0)
        # anivellar una mica: el que és molt fluix puja i el que és molt fort baixa, a poc a poc
        mo=sosfilt(MOB,y3,axis=0); w=int(3*SR); en=(mo**2).sum(1); c=np.r_[0,np.cumsum(np.r_[en[-w//2:],en,en[:w]])]; rm=10*np.log10((c[w:w+len(en)]-c[:len(en)])/w+1e-12); r0=np.median(rm); k=j.get('niv',.35)
        gn=np.clip(-(rm-r0)*k,-4,5); y3*=10**(gn[:,None]/20); y=y3[T:2*T+SR]
        y*=10**((OBJ-fort(y,MOB))/20)
        # límit suau
        L=10**(-1.5/20); pk=np.abs(y).max(1); n=int(.005*SR); from_=np.maximum.reduceat(pk,np.arange(0,len(pk),n)); from_=np.maximum(from_,np.r_[from_[1:],0]); from_=np.maximum(from_,np.r_[0,from_[:-1]]); gr=np.minimum(1,L/np.maximum(from_,1e-9)); s=np.copy(gr)
        for i in range(1,len(s)): s[i]=min(gr[i],s[i-1]+(1-s[i-1])*.06)
        G=np.interp(np.arange(len(pk)),np.arange(len(s))*n+n/2,s); y*=G[:,None]; y=np.clip(y,-.95,.95)
        lim=float(20*np.log10(np.percentile(s,5)))
        # el tall: canvi de so just a la junta, comparat amb el de la resta
        z=np.r_[y[T-SR*2:T].mean(1),y[:SR*2].mean(1)]; Mz,_,_=trets(np.r_[y[:T].mean(1),y[:SR].mean(1)]); d=np.r_[0,np.abs(np.diff(np.log1p(50*Mz/Mz.max()),axis=0)).sum(1)]; jn=T//H-2; junta=float((d<d[jn-1:jn+3].max()).mean())
        o=os.path.join(DEST,j['n']); r=subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a',f"{j.get('kbps',96)}k",'-joint_stereo','1',o+'.mp3'],input=y.astype('<f4').tobytes(),capture_output=True)
        return dict(n=j['n'],ini=round(ini,1),dur=round(T/SR,3),sim=round(sim,2),**info,greus=g,mob=round(l0,1),lim=round(lim,1),junta=round(junta,2),err=r.stderr.decode()[:80])
    except Exception as ex:
        import traceback; return dict(n=j['n'],err=traceback.format_exc()[-200:])
if __name__=='__main__':
    J=json.load(open(sys.argv[1]))
    with ProcessPoolExecutor(4) as ex:
        for r in ex.map(fes,J): print(json.dumps(r),flush=True)
