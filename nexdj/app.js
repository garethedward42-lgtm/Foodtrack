const deckData=[{id:1,bpm:124},{id:2,bpm:126},{id:3,bpm:128},{id:4,bpm:122}];
const audioCtx=new (window.AudioContext||window.webkitAudioContext)();
const masterGain=audioCtx.createGain();masterGain.gain.value=.8;masterGain.connect(audioCtx.destination);
const decks=[],library=[];const $=id=>document.getElementById(id);
function setStatus(message){$('audioStatus').textContent=message}
function bars(seed){let out='';for(let i=0;i<64;i++){let h=12+Math.abs(Math.sin(i*.48+seed)*Math.cos(i*.19+seed))*82;out+='<i style="height:'+h+'%"></i>'}return out}
function render(){
 $('decks').innerHTML=deckData.map(d=>'<article class="deck" data-deck="'+d.id+'"><div class="deckhead"><span class="deckname">DECK 0'+d.id+'</span><span class="trackname" id="track'+d.id+'">No track loaded</span></div><div class="vinylbox"><div class="vinyl" id="vinyl'+d.id+'"><span class="platterlabel">NEXDJ</span></div></div><div class="deckcontrols"><div class="wave">'+bars(d.id)+'</div><div class="transport"><button data-act="cue" data-id="'+d.id+'">CUE</button><button class="play" data-act="play" data-id="'+d.id+'">▶ PLAY</button><button data-act="stop" data-id="'+d.id+'">■</button></div><div class="sliders"><div class="control"><label><span>PITCH</span><span id="pitchVal'+d.id+'">0.0%</span></label><input data-act="pitch" data-id="'+d.id+'" type="range" min="-8" max="8" value="0"></div><div class="control"><label><span>TRIM / GAIN</span><span>0 dB</span></label><input data-act="gain" data-id="'+d.id+'" type="range" min="0" max="1.5" step=".01" value="1"></div></div><div class="cuebar"><button data-act="setcue" data-id="'+d.id+'">SET CUE</button><button data-act="rewind" data-id="'+d.id+'">REWIND 2s</button><button data-act="load" data-id="'+d.id+'">LOAD TRACK</button></div></div></article>').join('');
 $('mixer').innerHTML=deckData.map(d=>'<div class="channel" style="--accent:'+(d.id===1?'#30d8ff':d.id===2?'#ff4e9b':d.id===3?'#b18cff':'#ffb34e')+'"><strong>CHANNEL 0'+d.id+'</strong><label>HI<input type="range" min="-12" max="12" value="0"></label><label>MID<input type="range" min="-12" max="12" value="0"></label><label>LOW<input type="range" min="-12" max="12" value="0"></label><label>LEVEL<input data-act="level" data-id="'+d.id+'" type="range" min="0" max="1" step=".01" value="1"></label></div>').join('');
 deckData.forEach(d=>{let g=audioCtx.createGain();g.connect(masterGain);decks[d.id]={id:d.id,gain:g,buffer:null,source:null,playing:false,started:0,offset:0,pitch:1,cue:0}});
}
async function start(d){
 const x=decks[d];if(!x.buffer){setStatus('LOAD A TRACK');alert('Load an audio file onto Deck '+d+' first.');return}
 try{
  await audioCtx.resume();
  if(x.source){try{x.source.stop()}catch(e){}x.source=null}
  const s=audioCtx.createBufferSource();s.buffer=x.buffer;s.playbackRate.value=x.pitch;s.connect(x.gain);
  const offset=((x.offset%x.buffer.duration)+x.buffer.duration)%x.buffer.duration;
  s.onended=()=>{if(x.source===s){x.source=null;x.playing=false;$('vinyl'+d).classList.remove('playing')}};
  s.start(0,offset);x.source=s;x.started=audioCtx.currentTime;x.offset=offset;x.playing=true;
  $('vinyl'+d).classList.add('playing');setStatus('PLAYING');
 }catch(err){console.error(err);setStatus('AUDIO ERROR');alert('NexDJ could not start audio: '+(err.message||err))}
}
function stop(d){let x=decks[d];if(x.source){x.offset=(x.offset+(audioCtx.currentTime-x.started)*x.pitch)%x.buffer.duration;const s=x.source;x.source=null;try{s.stop()}catch(e){}}x.playing=false;$('vinyl'+d).classList.remove('playing')}
async function loadFile(file,d){
 setStatus('LOADING TRACK…');
 try{
  const data=await file.arrayBuffer();const buf=await audioCtx.decodeAudioData(data.slice(0));
  const x=decks[d];stop(d);x.buffer=buf;x.offset=0;x.cue=0;$('track'+d).textContent=file.name;
  setStatus('TRACK LOADED');await start(d);
 }catch(err){console.error('NexDJ file load/decode failed',err);setStatus('UNSUPPORTED FILE');alert('NexDJ could not read this file. Try an MP3, WAV, AAC or FLAC file. Details: '+(err.message||err))}
}
$('decks').addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;let d=+b.dataset.id,x=decks[d];switch(b.dataset.act){case'play':x.playing?stop(d):start(d);break;case'stop':stop(d);x.offset=0;break;case'cue':stop(d);x.offset=x.cue;start(d);break;case'setcue':x.cue=x.playing?(x.offset+(audioCtx.currentTime-x.started)*x.pitch):x.offset;break;case'load':$('files').dataset.deck=d;$('files').click();break;case'rewind':if(x.buffer){let pos=x.playing?(x.offset+(audioCtx.currentTime-x.started)*x.pitch):x.offset;x.offset=Math.max(0,pos-2);start(d)}break}});
document.addEventListener('input',e=>{let a=e.target.dataset.act,d=+e.target.dataset.id;if(a==='pitch'){let x=decks[d];x.pitch=1+Number(e.target.value)/100;if(x.source)x.source.playbackRate.value=x.pitch;$('pitchVal'+d).textContent=Number(e.target.value).toFixed(1)+'%'}if(a==='gain'||a==='level')decks[d].gain.gain.value=+e.target.value});
$('addTracks').onclick=()=>{$('files').dataset.deck='';$('files').click()};
$('files').onchange=e=>{const requestedDeck=Number($('files').dataset.deck||0);const files=[...e.target.files];e.target.value='';$('files').dataset.deck='';files.forEach(f=>{library.push(f);const row=document.createElement('div');row.className='track';const name=document.createElement('span');name.textContent=f.name;const controls=document.createElement('div');controls.className='track-deck-buttons';for(let deck=1;deck<=4;deck++){const button=document.createElement('button');button.textContent='DECK '+deck;button.onclick=()=>loadFile(f,deck);controls.append(button)}row.append(name,controls);$('trackList').append(row);if(requestedDeck)loadFile(f,requestedDeck)})};
$('master').oninput=e=>masterGain.gain.value=+e.target.value;
$('crossfader').oninput=e=>{const v=+e.target.value;[1,2,3,4].forEach(d=>{const side=d<=2?Math.max(0,1-v):Math.max(0,v);decks[d].gain.gain.value=side})};
$('stopAll').onclick=()=>{deckData.forEach(d=>stop(d.id));setStatus('READY')};
$('midiBtn').onclick=async()=>{if(!navigator.requestMIDIAccess){alert('MIDI access is not available in this build yet. Jogvision mapping is the next integration stage.');return}try{let midi=await navigator.requestMIDIAccess();let names=[...midi.inputs.values()].map(i=>i.name);alert(names.length?'MIDI devices found: '+names.join(', '):'No MIDI devices found.')}catch(e){alert('MIDI permission was not granted.')}};
render();