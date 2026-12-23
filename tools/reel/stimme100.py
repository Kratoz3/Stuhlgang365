# Platzhalter-Sprecher: Supertonic 3 über sherpa-onnx (Modellordner in STIMME100). Zum Ende hin schneller und höher
import os,glob,numpy as np,sherpa_onnx as so
from scipy.signal import resample_poly
D=os.environ.get('STIMME100') or glob.glob('/home/claude/reel/dl/sherpa-onnx-supertonic-3*')[0];f=lambda n:glob.glob(D+'/'+n)[0]
TTS=so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(supertonic=so.OfflineTtsSupertonicModelConfig(duration_predictor=f('duration_predictor*.onnx'),text_encoder=f('text_encoder*.onnx'),vector_estimator=f('vector_estimator*.onnx'),vocoder=f('vocoder*.onnx'),tts_json=f('tts.json'),unicode_indexer=f('unicode_indexer*'),voice_style=f('voice*')),num_threads=2)));SR=TTS.sample_rate
def sag(text,i=0):
    hoch=[100,97,97,97,95,98,96,92,96,94,91,91,102,100][i]/100;g=so.GenerationConfig();g.sid=5;g.speed=(1.38 if i<12 else 1.18)*hoch;g.num_steps=16;g.extra={'lang':'de'}
    x=np.array(TTS.generate(text,g).samples,np.float32);x=resample_poly(x,round(hoch*200),200) if hoch!=1 else x # kürzer = höher
    # lange Pausen kürzen
    n=int(.02*SR);e=np.array([abs(x[k:k+n]).max() for k in range(0,len(x)-n,n)]);o=[];still=0
    for k,v in enumerate(e):
        still=still+1 if v<.012 else 0
        if still<9:o.append(x[k*n:k*n+n])
    x=np.concatenate(o);j=np.where(abs(x)>.012)[0];return x[j[0]:j[-1]+1500]
