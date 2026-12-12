"""An eight-second stereo score for the 4.0 cut. Run after eden.py."""
import numpy as np, wave, subprocess
sr=48000
t=np.arange(8*sr)/sr
rng=np.random.default_rng(475)
mix=np.zeros((len(t),2))
def add(s,pan):
    mix[:]+=s[:,None]*np.sqrt([1-pan,1+pan])
def voice(start,hz,amp,attack,decay,pan,partials):
    age=np.maximum(t-start,0)
    env=(1-np.exp(-age/attack))*np.exp(-age/decay)
    for k,a in partials:
        add(amp*env*a*np.sin(2*np.pi*hz*k*age+.11*np.sin(12*age)),pan)
for start,root in [(0,73.416),(2.5,58.27),(4.5,87.307),(6.333,73.416)]:
    for n,ratio in enumerate([1,1.5,2,2.25,3,4]):
        for direction in [-1,1]:
            voice(start,root*ratio*(1+direction*.0028),.097/(n+1)**.6,.18,.97,direction*.68,[(1,1),(2,.23),(3,.14),(5,.045)])
    age=np.maximum(t-start,0)
    add(.33*np.sin(2*np.pi*(root*.5*age-3*np.exp(-age*22)))*(1-np.exp(-age*142))*np.exp(-age*3.1),0)
for j,(start,f) in enumerate([(0.28,587.33),(1.05,880),(1.86,659.25),(2.50,1174.66),(2.81,880),(3.45,698.46),(4.5,523.25),(5.06,698.46),(5.56,880),(6.33,1174.66),(6.66,880)]):
    voice(start,f,.091,.007,1.02,.48*(-1)**j,[(1,1),(2.01,.22),(3.98,.085)])
for pan in [-.73,.73]:
    air=rng.normal(size=len(t))
    for at in [2.49,4.5,5.71,6.33,7.22]:
        sweep=np.exp(-np.abs(t-at)*5.1)
        add(.11*np.convolve(air,np.ones(26)/np.sqrt(26),mode='same')*sweep,pan)
for delay,amp in [(11600,.19),(17400,.12),(21300,.1),(33840,.06)]:
    mix[delay:]+=mix[:-delay,::-1]*amp
mix*=np.clip((8-t)/.55,0,1)[:,None]*np.clip(t/.12,0,1)[:,None]
with wave.open('dist/score.wav','wb') as w:
    w.setparams((2,2,sr,0,'NONE','NONE'))
    w.writeframes((np.tanh(mix*1.9)*30000).astype('<i2').tobytes())
subprocess.run(['ffmpeg','-loglevel','error','-y','-i','dist/eden.mp4','-i','dist/score.wav','-c:v','copy','-c:a','aac','-b:a','160k','-movflags','+faststart','dist/eden-score.mp4'],check=True)
