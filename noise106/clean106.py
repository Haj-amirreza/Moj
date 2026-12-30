"""Conservative, offline voice-only noise suppression. No timing changes."""
import numpy as np
from scipy import signal,ndimage
def db(x):return 10*np.log10(np.maximum(x,1e-14))
def clean_voice(x,sr,priority=False):
    # x is one channel of a verified dual-mono isolated speech track.
    nfft=512 if sr<=32000 else 1024
    f,t,Z=signal.stft(x,sr,nperseg=nfft,noverlap=3*nfft//4,boundary='zeros',padded=True)
    P=(np.abs(Z)**2).astype(np.float32)
    energy=np.sum(P,axis=0)
    d=db(energy)
    loud=float(np.quantile(d,.8))
    # Silence may be digitally zero; estimate the nonzero low energy tail instead.
    low=(d>max(-100,loud-62))&(d<loud-24)
    if low.sum()<max(24,int(len(d)*.016)):
        return x,{'applied':False,'reason':'no consistent low-energy floor'}
    floor=float(np.quantile(d[low],.30))
    # Reject isolated breath peaks/syllable tails; robust median of quieter low-energy frames.
    profileMask=low&(d<=floor+5)
    if profileMask.sum()<20:return x,{'applied':False,'reason':'floor too short'}
    noise=np.median(P[:,profileMask],axis=1)
    # A very low floor is left untouched; don't process already clean voices.
    if floor<max(-69,loud-52):return x,{'applied':False,'reason':'already quiet','floor':round(floor,2)}
    # Gentle spectral subtraction: attenuate noise-dominated bins much less in active speech.
    # No hard gate; smooth frequency and temporal gain to avoid musical artifacts.
    strength=1.6 if priority else 1.25
    ratio=np.maximum(0,1-strength*noise[:,None]/np.maximum(P,1e-15))
    gain=np.sqrt(ratio)
    # Time-dependent floor: 2.5/3.5 dB max on speech, 8/11dB in quiet areas.
    quietness=np.clip((loud-16-d)/22,0,1)
    minGain=10**(-( (3.5 if priority else 2.5)+(7.5 if priority else 5.5)*quietness )/20)
    gain=np.maximum(gain,minGain[None,:])
    # Soft expansion on truly quiet frames, never a hard gate. A short symmetric
    # look-ahead keeps consonant attacks from being attenuated.
    soft=ndimage.gaussian_filter1d(np.clip((loud-23-d)/19,0,1),2.0,mode='nearest')
    gain*=10**(-(4.5 if priority else 3.0)*soft[None,:]/20)
    # Only tame unusually dominant sibilant/high-frequency energy, not all treble.
    hf=(f>=4700)&(f<=min(10500,sr*.47))
    if hf.any():
        hfr=db(P[hf].sum(axis=0)/np.maximum(energy,1e-14))
        excess=np.clip((hfr+12)/8,0,1)*np.clip((d-(loud-20))/12,0,1)
        excess=ndimage.gaussian_filter1d(excess,1.5,mode='nearest')
        taper=np.clip((f-4000)/1400,0,1)
        gain*=10**(-(2.5 if priority else 1.5)*taper[:,None]*excess[None,:]/20)
    gain=ndimage.gaussian_filter(gain,sigma=(1.1,1.3),mode='nearest')
    _,out=signal.istft(Z*gain,sr,nperseg=nfft,noverlap=3*nfft//4,boundary=True)
    out=out[:len(x)]
    assert len(out)==len(x)
    # Same frame mask in before/after, separately monitor active speech. Don't infer MOS.
    _,_,newZ=signal.stft(out,sr,nperseg=nfft,noverlap=3*nfft//4,boundary='zeros',padded=True)
    newEnergy=(np.abs(newZ)**2).sum(axis=0)
    active=d>=loud-8
    q=float(db(np.sum(energy[profileMask]))-db(np.sum(newEnergy[profileMask])))
    a=float(db(np.sum(energy[active]))-db(np.sum(newEnergy[active])))
    # Seek measurable quiet-frame gain, safeguard active energy and waveform.
    if q<1.0 or abs(a)>1.0:return x,{'applied':False,'reason':'quality guard','quietReductionDb':round(q,2),'activeLossDb':round(a,2)}
    out=np.asarray(out,dtype=np.float32)
    peak=float(np.max(np.abs(out)))
    if peak>0.97:out*=.97/peak
    corr=float(np.dot(x,out)/(np.linalg.norm(x)*np.linalg.norm(out)+1e-14))
    if corr<.985:return x,{'applied':False,'reason':'waveform guard','correlation':round(corr,5)}
    return out,{'applied':True,'floor':round(floor,2),'quietReductionDb':round(q,2),'activeLossDb':round(a,2),'correlation':round(corr,6),'priority':priority,'samples':len(x)}
