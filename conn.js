/* 점프 Live (Pro) — 선생님마다 자기 파이어베이스를 연결해서 쓰기 (pro.html 설치 도우미 · monitor.html 큰 화면이 함께 씀)
   연결 정보는 이 브라우저에만 기억함(jrl_pro). 다른 컴퓨터에서는 '내 Pro 주소'(?c=...)로 들어오면 바로 연결됨 */
window.JLP=(function(){
  const KEY='jrl_pro', FIELDS=['apiKey','authDomain','databaseURL','projectId','storageBucket','messagingSenderId','appId'];
  const HOST=/^[a-z0-9-]+\.(firebaseio\.com|[a-z0-9-]+\.firebasedatabase\.app)$/;
  const b64e=s=>btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  const b64d=s=>{ s=s.replace(/-/g,'+').replace(/_/g,'/'); while(s.length%4) s+='='; return decodeURIComponent(escape(atob(s))); };
  const host=u=>{ const m=String(u||'').trim().match(/^https:\/\/([^\/?#]+)/); return m&&HOST.test(m[1])?m[1]:''; };
  // 콘솔에서 복사한 firebaseConfig 글자 → 설정값. 데이터베이스 주소는 따로 붙여 넣어도 됨. {cfg} 또는 {err}
  function parse(text){
    const t=String(text||''), c={};
    FIELDS.forEach(k=>{ const m=t.match(new RegExp(k+'\\s*["\']?\\s*:\\s*["\']([^"\']+)["\']')); if(m) c[k]=m[1].trim(); });
    if(!c.apiKey||!c.projectId||!c.appId) return {err:'apiKey, projectId, appId가 모두 들어 있는지 확인해 주세요.'};
    if(!host(c.databaseURL)){ const u=t.match(/https:\/\/[a-z0-9-]+\.(?:firebaseio\.com|[a-z0-9-]+\.firebasedatabase\.app)/); if(!u) return {err:'데이터베이스 주소가 빠져 있어요. Realtime Database 화면 위쪽의 https:// 주소를 이 칸 맨 아래에 붙여 넣어 주세요.'}; c.databaseURL=u[0]; }
    c.databaseURL='https://'+host(c.databaseURL); if(!c.authDomain) c.authDomain=c.projectId+'.firebaseapp.com';
    return {cfg:c};
  }
  const encode=c=>b64e(JSON.stringify(Object.assign({k:c.apiKey,p:c.projectId,a:c.appId,u:host(c.databaseURL)},c.authDomain&&c.authDomain!==c.projectId+'.firebaseapp.com'?{d:c.authDomain}:{})));
  function decode(s){ try{ const j=JSON.parse(b64d(String(s))); if(!j.k||!j.p||!j.a||!HOST.test(j.u||'')) return null;
    return {apiKey:j.k,projectId:j.p,appId:j.a,databaseURL:'https://'+j.u,authDomain:j.d||j.p+'.firebaseapp.com'}; }catch(e){ return null; } }
  const get=()=>{ try{ return localStorage.getItem(KEY)||''; }catch(e){ return ''; } };
  const set=s=>{ try{ s?localStorage.setItem(KEY,s):localStorage.removeItem(KEY); }catch(e){} };
  const emails=t=>String(t||'').toLowerCase().split(/[\s,]+/).filter(Boolean);
  const okEmail=e=>/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(e);
  const rules=list=>RULES.replace('__EMAILS__','('+list.map(e=>"auth.token.email.toLowerCase() == '"+e+"'").join(' || ')+')');
  const RULES=`{
  "rules": {
    "users": {
      "$uid": {
        ".read": "auth != null && auth.uid == $uid",
        ".write": "auth != null && auth.uid == $uid",
        "rooms": {
          "$room": {
            ".validate": "newData.isNumber() && $room.matches(/^[A-Za-z0-9_-]{20,64}$/)"
          }
        },
        "$other": {
          ".validate": false
        }
      }
    },
    "rooms": {
      "$room": {
        ".read": "$room.matches(/^[A-Za-z0-9_-]{20,64}$/)",
        "owner": {
          ".write": "auth != null && $room.matches(/^[A-Za-z0-9_-]{20,64}$/) && ((!data.exists() && newData.val() == auth.uid && auth.token.email_verified == true && __EMAILS__) || (data.val() == auth.uid && !newData.exists() && !newData.parent().child('control').exists()))",
          ".validate": "newData.isString()"
        },
        "meta": {
          ".write": "auth != null && newData.parent().child('owner').val() == auth.uid",
          ".validate": "newData.hasChildren(['g', 'c', 'max'])",
          "g": {
            ".validate": "newData.isNumber() && newData.val() >= 1 && newData.val() <= 6"
          },
          "c": {
            ".validate": "newData.isNumber() && newData.val() >= 1 && newData.val() <= 30"
          },
          "max": {
            ".validate": "newData.isNumber() && newData.val() >= 1 && newData.val() <= 60"
          },
          "at": {
            ".validate": "newData.isNumber()"
          },
          "list": {
            ".validate": "newData.isString() && newData.val().length <= 200 && newData.val().matches(/^[0-9]{1,2}-[0-9]{1,2}:[0-9]{1,2}(:[0-9]{1,2}(-[0-9]{1,2})*)?(,[0-9]{1,2}-[0-9]{1,2}:[0-9]{1,2}(:[0-9]{1,2}(-[0-9]{1,2})*)?)*$/)"
          },
          "tc": {
            ".validate": "newData.isString() && newData.val().length <= 200 && newData.val().matches(/^[0-9]{1,2}-[0-9]{1,2}(,[0-9]{1,2}-[0-9]{1,2})*$/)"
          },
          "$other": {
            ".validate": false
          }
        },
        "control": {
          ".write": "auth != null && newData.parent().child('owner').val() == auth.uid",
          ".validate": "newData.hasChildren(['ph'])",
          "ph": {
            ".validate": "newData.isString() && newData.val().matches(/^(open|go|end)$/)"
          },
          "id": {
            ".validate": "newData.isString() && newData.val().length <= 32"
          },
          "at": {
            ".validate": "newData.isNumber()"
          },
          "dur": {
            ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 3600"
          },
          "who": {
            ".validate": "newData.isString() && newData.val().length <= 16"
          },
          "sl": {
            ".validate": "newData.isString() && newData.val().length <= 200"
          },
          "$other": {
            ".validate": false
          }
        },
        "devs": {
          ".write": "!newData.exists() && auth != null && data.parent().child('owner').val() == auth.uid",
          "$dev": {
            ".write": "$dev.matches(/^[a-z0-9]{8,16}$/) && ((newData.exists() && root.child('rooms').child($room).child('control').exists()) || (!newData.exists() && auth != null && root.child('rooms').child($room).child('owner').val() == auth.uid))",
            ".validate": "newData.hasChildren(['g', 'c', 'n', 'cnt', 'st', 'run', 't'])",
            "g": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 6"
            },
            "c": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 30"
            },
            "n": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 99"
            },
            "cnt": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 5000"
            },
            "rate": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 400"
            },
            "best": {
              ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 5000"
            },
            "st": {
              ".validate": "newData.isString() && newData.val().matches(/^(ready|away|hand|jump|stop|hidden|off)$/)"
            },
            "run": {
              ".validate": "newData.isBoolean()"
            },
            "ctl": {
              ".validate": "newData.isString() && newData.val().length <= 32"
            },
            "v": {
              ".validate": "newData.isString() && newData.val().length <= 16"
            },
            "t": {
              ".validate": "newData.isNumber() && newData.val() <= now + 60000"
            },
            "$other": {
              ".validate": false
            }
          }
        }
      }
    }
  }
}`;
  return {parse,encode,decode,get,set,emails,okEmail,rules,host};
})();
