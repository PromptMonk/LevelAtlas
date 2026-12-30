'use strict';
(()=>{const q=new URLSearchParams(location.search);const id=q.get('id'),nonce=q.get('nonce');let done=false;window.Atlas=Object.freeze({lang:q.get('lang')==='zh'?'zh':'en',complete(){if(done)return;done=true;if(id&&nonce&&parent!==window)parent.postMessage({type:'atlas.complete',version:1,id,nonce},'*');}})})();
