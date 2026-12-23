# Sprecher: Thorsten-Voice über Piper. Braucht „pip install piper-tts“ und das Stimmmodell (Pfad in STIMME)
import os,wave
import numpy as np
from piper import PiperVoice
from piper.config import SynthesisConfig
D=os.environ.get('STIMME','/home/claude/reel/dl/vits-piper-de_DE-thorsten-high/de_DE-thorsten-high.onnx')
V=PiperVoice.load(D,config_path=D+'.json');SR=V.config.sample_rate
def sag(text,tempo=1.12,pause=.12):
    o=[]
    for c in V.synthesize(text,SynthesisConfig(length_scale=1/tempo,noise_scale=.72,noise_w_scale=.85)):
        x=c.audio_float_array;i=np.where(abs(x)>.012)[0];o+=[x[max(0,i[0]-300):i[-1]+1800],np.zeros(int(SR*pause),np.float32)]
    x=np.concatenate(o[:-1]);return x/abs(x).max()*.95
