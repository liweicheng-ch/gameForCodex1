const App=(function(){
  var LS_KEY='brainisland_data';
  var state=loadState();
  function defaultState(){return{onboarded:false,nickname:'小兔',age:4,avatar:'rabbit',stars:0,totalGames:0,streakDays:0,lastPlayDate:null,totalMinutes:0,sessionMinutes:0,abilities:{attention:1,memory:1,logic:1,reading:1},abilityExp:{attention:0,memory:0,logic:0,reading:0},dailyDone:0,dailyDate:new Date().toDateString(),dailyTasks:[{text:'完成1次专注力游戏',done:false},{text:'完成1次记忆力游戏',done:false},{text:'完成1次逻辑游戏',done:false},{text:'读1个故事',done:false}],volume:0.6};}
  function loadState(){try{var r=localStorage.getItem(LS_KEY);return r?Object.assign(defaultState(),JSON.parse(r)):defaultState();}catch(e){return defaultState();}}
  function save(){localStorage.setItem(LS_KEY,JSON.stringify(state));}
  function getReadingLevel(){var a=state.age;if(a<=3)return'A';if(a<=4)return'B';if(a<=5)return'C';return'D';}
    var navStack=[];
  function show(id){document.querySelectorAll('.screen').forEach(function(s){s.classList.remove('active');});var el=document.getElementById(id);if(el)el.classList.add('active');}
  function pushNav(id){navStack.push(id);}
  function goBack(){if(navStack.length>0){show(navStack.pop());}else{goHome();}}
  function goHome(){if(!state.onboarded){showOnboard();return;}navStack=[];refreshHome();show('screen-home');AudioEngine.bgmStart();}
  function nav(tab){AudioEngine.uiClick();navStack=[];if(tab==='home'){refreshHome();show('screen-home');AudioEngine.bgmStart();}else if(tab==='learn'){refreshLearn();show('screen-learn');}else if(tab==='story'){show('screen-story');AudioEngine.bgmStop();}else if(tab==='profile'){refreshProfile();show('screen-profile');}}
  var sessionTimer=null;
  function startTimeTracking(){if(sessionTimer)return;sessionTimer=setInterval(function(){state.sessionMinutes++;if(state.sessionMinutes%5===0)save();},60000);}
  function stopTimeTracking(){if(sessionTimer){clearInterval(sessionTimer);sessionTimer=null;}state.totalMinutes+=state.sessionMinutes;state.sessionMinutes=0;save();}
  function updateStreak(){var today=new Date().toDateString();if(state.lastPlayDate===today)return;var yesterday=new Date(Date.now()-86400000).toDateString();if(state.lastPlayDate===yesterday)state.streakDays++;else if(state.lastPlayDate!==today)state.streakDays=1;state.lastPlayDate=today;save();}
  function refreshHome(){
    document.getElementById('home-name').textContent=state.nickname;
    document.getElementById('home-stars').textContent=state.stars;
    var avDiv=document.getElementById('home-avatar');
    avDiv.innerHTML='<img src="../assets/images/characters/'+state.avatar+'.png" onerror="this.parentElement.textContent=\'🐰\'">';
    ['attention','memory','logic','reading'].forEach(function(a){var el=document.getElementById('lv-'+a);if(el)el.textContent=state.abilities[a];});
    if(state.dailyDate!==new Date().toDateString()){state.dailyDone=0;state.dailyDate=new Date().toDateString();state.dailyTasks=[{text:'完成1次专注力游戏',done:false},{text:'完成1次记忆力游戏',done:false},{text:'完成1次逻辑游戏',done:false},{text:'读1个故事',done:false}];save();}
    document.getElementById('daily-done').textContent=state.dailyDone;
    var pf=document.getElementById('daily-progress-fill');if(pf)pf.style.width=Math.round((state.dailyDone/4)*100)+'%';
    renderDailyTasks();
  }
  function renderDailyTasks(){var el=document.getElementById('daily-tasks');if(!el)return;el.innerHTML=state.dailyTasks.map(function(t){return '<div class="daily-task '+(t.done?'done':'')+'"><span class="dt-check">'+(t.done?'✅':'⬜')+'</span><span>'+t.text+'</span></div>';}).join('');}
  function completeDailyTask(cat){var map={attention:0,memory:1,logic:2,reading:3};var idx=map[cat];if(idx!==undefined&&!state.dailyTasks[idx].done){state.dailyTasks[idx].done=true;state.dailyDone++;save();}}
  function refreshLearn(){['attention','memory','logic','reading'].forEach(function(a){var lv=document.getElementById('learn-lv-'+a);var bar=document.getElementById('bar-'+a);if(lv)lv.textContent=state.abilities[a];if(bar)bar.style.width=Math.min(state.abilityExp[a]%100,100)+'%';});}
  function refreshProfile(){
    document.getElementById('profile-name').textContent=state.nickname;
    document.getElementById('profile-age').textContent=state.age;
    document.getElementById('stat-stars').textContent=state.stars;
    document.getElementById('stat-games').textContent=state.totalGames;
    document.getElementById('stat-streak').textContent=state.streakDays;
    document.getElementById('stat-time').textContent=state.totalMinutes;
    var avDiv=document.getElementById('profile-avatar');
    avDiv.innerHTML='<img src="../assets/images/characters/'+state.avatar+'.png" onerror="this.parentElement.textContent=\'🐰\'">';
    var rb=document.getElementById('report-bars');if(!rb)return;rb.innerHTML='';
    var colors={attention:'#26A69A',memory:'#9C27B0',logic:'#FF9800',reading:'#3F51B5'};
    var labels={attention:'专注力',memory:'记忆力',logic:'逻辑',reading:'阅读'};
    ['attention','memory','logic','reading'].forEach(function(a){var pct=Math.min(state.abilityExp[a]%100,100);rb.innerHTML+='<div class="report-row"><span class="rr-label">'+labels[a]+'</span><div class="rr-bar"><div class="rr-fill" style="width:'+pct+'%;background:'+colors[a]+'"></div></div><span class="rr-val">Lv.'+state.abilities[a]+'</span></div>';});
  }
  function addExp(ability,amount){state.abilityExp[ability]+=amount;if(state.abilityExp[ability]>=100){state.abilityExp[ability]-=100;state.abilities[ability]++;AudioEngine.sfxLevelUp();}state.stars+=amount;state.totalGames++;updateStreak();completeDailyTask(ability);startTimeTracking();save();}
  function openAbility(ability){AudioEngine.uiClick();pushNav(document.querySelector('.screen.active')?document.querySelector('.screen.active').id:'screen-home');GameEngine.openAbility(ability);}
  function resetData(){showOverlay('confirm','确定要重置所有数据吗？',function(){state=defaultState();save();nav('home');});}
  function showOverlay(type,msg,onConfirm){var el=document.getElementById('overlay-confirm');document.getElementById('confirm-msg').textContent=msg;el.style.display='flex';el._onConfirm=onConfirm;}
  function confirmYes(){var el=document.getElementById('overlay-confirm');el.style.display='none';if(el._onConfirm)el._onConfirm();}
  function confirmNo(){document.getElementById('overlay-confirm').style.display='none';}
  var AVATARS=[{id:'rabbit',label:'小兔'},{id:'bear',label:'小熊'},{id:'cat_avatar',label:'小猫'},{id:'dog_avatar',label:'小狗'},{id:'fox',label:'小狐狸'}];
  var NICKNAMES=['小兔','小熊','小猫咪','小狗狗','小狐狸','小星星','小月亮','小太阳','小豆豆','小苹果'];
  var obStep=0,obNickname='小兔',obAge=4,obAvatar='rabbit';
  function showOnboard(){obStep=0;show('screen-onboard');renderOnboard();}
  function renderOnboard(){
    var el=document.getElementById('onboard-body');
    var title=document.getElementById('onboard-title');
    var progress=document.getElementById('onboard-progress');
    if(progress)progress.innerHTML=[0,1,2].map(function(i){return '<span class="ob-dot '+(i<=obStep?'active':'')+'"></span>';}).join('');
    if(obStep===0){title.textContent='🏝️ 选择你的角色';el.innerHTML='<div class="avatar-pick">'+AVATARS.map(function(a){return '<div class="avatar-option '+(a.id===obAvatar?'selected':'')+'" onclick="App.pickAvatar(\''+a.id+'\')"><img src="../assets/images/characters/'+a.id+'.png" alt="'+a.label+'"></div>';}).join('')+'</div><p style="margin-top:12px;font-size:18px;font-weight:600">'+(AVATARS.find(function(a){return a.id===obAvatar;})||{}).label+'</p><div class="onboard-nav"><button class="btn btn-primary btn-xl" onclick="App.nextOnboard()">下一步</button></div>';}
    else if(obStep===1){title.textContent='🎂 你几岁啦？';el.innerHTML='<div class="age-pick">'+[3,4,5,6].map(function(a){return '<div class="age-btn '+(a===obAge?'selected':'')+'" onclick="App.pickAge('+a+')">'+a+'<span style="font-size:12px;display:block;margin-top:2px">岁</span></div>';}).join('')+'</div><div class="onboard-nav"><button class="btn btn-primary btn-xl" onclick="App.nextOnboard()">下一步</button></div>';}
    else if(obStep===2){title.textContent='✨ 你叫什么名字？';el.innerHTML='<div class="nickname-pick">'+NICKNAMES.map(function(n){return '<div class="nickname-btn '+(n===obNickname?'selected':'')+'" onclick="App.pickNickname(\''+n+'\')">'+n+'</div>';}).join('')+'</div><div class="onboard-nav"><button class="btn btn-primary btn-xl" onclick="App.finishOnboard()">开始冒险！🎉</button></div>';}
  }
  function pickAvatar(a){obAvatar=a;AudioEngine.uiClick();renderOnboard();}
  function pickAge(a){obAge=a;AudioEngine.uiClick();renderOnboard();}
  function pickNickname(n){obNickname=n;AudioEngine.uiClick();renderOnboard();}
  function nextOnboard(){AudioEngine.uiClick();obStep++;renderOnboard();}
  function finishOnboard(){state.onboarded=true;state.nickname=obNickname;state.age=obAge;state.avatar=obAvatar;save();AudioEngine.uiConfirm();goHome();}
  function setVolume(v){state.volume=v;var s=document.getElementById('vol-slider');if(s)s.value=v;var l=document.getElementById('vol-label');if(l)l.textContent=Math.round(v*100)+'%';AudioEngine.setMasterVolume(v);save();}
  function toggleMute(){if(state.volume>0){state._prevVol=state.volume;setVolume(0);}else{setVolume(state._prevVol||0.6);}}
  
  var readingStoryData=null;
  function startReadingGame(engine){
    AudioEngine.bgmStop();AudioEngine.uiClick();
    var ctx={difficulty:Math.floor(state.abilities.reading/10),readingLevel:getReadingLevel()};
    var data=Games.engines[engine](ctx);
    readingStoryData=data;
    var el=document.getElementById('game-stage');
    el.innerHTML='<div class="reading-story-view"><div class="reading-story-title">'+(data.storyTitle||'')+'</div><div class="reading-story-text">'+(data.storyText||'')+'</div>'+(data.autoSpeak?'<button class="btn btn-primary" onclick="App.speakStory()">🔊 听故事</button>':'')+'<button class="btn btn-primary" onclick="App.startQuizFromStory()">开始答题 →</button></div>';
    document.getElementById('game-instruction').textContent=data.storyTitle||'阅读';
    document.getElementById('game-level').textContent='故事';
    document.getElementById('game-score').textContent='0';
    document.getElementById('game-lives').innerHTML=Array(3).fill('❤️').join('');
    var pb=document.getElementById('game-pause-btn');if(pb)pb.style.display='none';
    show('screen-game');
    if(data.autoSpeak&&data.storyText){AudioEngine.speak(data.storyText);}
  }
  function speakStory(){if(readingStoryData&&readingStoryData.storyText){AudioEngine.speak(readingStoryData.storyText);}}
  function startQuizFromStory(){
    AudioEngine.uiClick();
    if(!readingStoryData||!readingStoryData.tiles)return;
    show('screen-game');
    var pb=document.getElementById('game-pause-btn');if(pb)pb.style.display='';
    GameEngine.beginReadingQuiz(readingStoryData);
  }return{show:show,goHome:goHome,goBack:goBack,nav:nav,openAbility:openAbility,resetData:resetData,showOnboard:showOnboard,pickAvatar:pickAvatar,pickAge:pickAge,pickNickname:pickNickname,nextOnboard:nextOnboard,finishOnboard:finishOnboard,refreshHome:refreshHome,refreshLearn:refreshLearn,refreshProfile:refreshProfile,renderDailyTasks:renderDailyTasks,state:function(){return state;},addExp:addExp,setVolume:setVolume,toggleMute:toggleMute,showOverlay:showOverlay,confirmYes:confirmYes,confirmNo:confirmNo,startTimeTracking:startTimeTracking,stopTimeTracking:stopTimeTracking,startReadingGame:startReadingGame,speakStory:speakStory,startQuizFromStory:startQuizFromStory};
})();
var GameEngine=(function(){
  var currentAbility=null,currentGame=null,gameState=null;
  var score=0,lives=3,difficulty=1,consecutiveCorrect=0,consecutiveWrong=0;
  function openAbility(ability){
    currentAbility=ability;
    var list=Games.catalog[ability];if(!list)return;
    var titles={attention:'专注森林',memory:'记忆山',logic:'思维城',reading:'故事森林'};
    document.getElementById('gs-title').textContent=titles[ability]||ability;
    var el=document.getElementById('game-list');
    el.innerHTML=list.map(function(g){return '<div class="game-card" onclick="GameEngine.start(\''+ability+'\',\''+g.id+'\')"><div class="game-card-icon">'+g.icon+'</div><div class="game-card-info"><h3>'+g.name+'</h3><p>'+g.desc+'</p></div><div class="game-card-lv">Lv.'+App.state().abilities[ability]+'</div></div>';}).join('');
    App.show('screen-game-select');
  }
  function start(ability,gameId){
    if(ability==='reading'){startReadingGame(gameId);return;}
    AudioEngine.uiClick();currentAbility=ability;
    var gameDef=Games.catalog[ability]?Games.catalog[ability].find(function(g){return g.id===gameId;}):null;
    if(!gameDef)return;currentGame=gameDef;score=0;lives=3;
    difficulty=App.state().abilities[ability];consecutiveCorrect=0;consecutiveWrong=0;
    gameState={phase:'playing',level:1};
    document.getElementById('game-title-bar').textContent=gameDef.name;
    document.getElementById('game-lv').textContent=difficulty;
    document.getElementById('game-score').textContent='0';
    updateLives();App.show('screen-game');
    document.getElementById('pause-overlay').style.display='none';
    AudioEngine.bgmStop();
    loadLevel();
  }
  function loadLevel(){
    var data=Games.engines[currentGame.engine]({difficulty:difficulty,level:gameState.level});
    if(!data)return;
    gameState.data=data;gameState.phase='playing';
    gameState.correctCount=0;
    gameState.totalCorrect=data.correctCount||(data.tiles?data.tiles.filter(function(t){return t.correct;}).length:1);
    gameState.matchedPairs=0;gameState.selectedForSort=[];
    renderStage(data);
    // TTS: read instruction aloud
    if(data.instruction){AudioEngine.speak(data.instruction);}
    // Play animal sound for listen_choose
    if(data.soundAnimal){setTimeout(function(){AudioEngine.playAnimal(data.soundAnimal.name);},600);}
  }
  function renderStage(data){
    var stage=document.getElementById('game-stage');
    if(data.flashCards){
      stage.innerHTML='<div class="game-instruction">👁️ 记住这些！</div><div class="game-grid">'+data.flashCards.map(function(c){return '<div class="game-tile tile-large" style="pointer-events:none"><img src="'+c.img+'"></div>';}).join('')+'</div>';
      setTimeout(function(){stage.innerHTML='<div class="game-instruction">⚡ 出现了哪些？全选！</div><div class="game-grid">'+data.tiles.map(function(t,i){return '<div class="game-tile tile-large" onclick="GameEngine.tapTile('+i+')"><img src="'+t.img+'"></div>';}).join('')+'</div>';},data.flashTime);
      return;
    }
    if(data.sequence){
      stage.innerHTML='<div class="game-instruction">🔢 记住顺序！</div><div class="seq-display">'+data.sequence.map(function(a,i){return '<div class="seq-item"><img src="'+a.img+'"><span class="seq-num">'+(i+1)+'</span></div>';}).join('')+'</div>';
      setTimeout(function(){
        var shuffled=Games.shuffle(data.sequence);
        gameState.seqData={shuffled:shuffled,idx:0,total:data.sequence.length,original:data.sequence};
        stage.innerHTML='<div class="game-instruction" id="seq-inst">第1个是什么？</div><div class="game-grid">'+shuffled.map(function(a,i){return '<div class="game-tile tile-large" onclick="GameEngine.tapSeq('+i+')"><img src="'+a.img+'"></div>';}).join('')+'</div>';
      },data.seqTime);
      return;
    }
    if(data.colorSequence){
      stage.innerHTML='<div class="game-instruction">🌈 记住颜色顺序！</div><div class="seq-display">'+data.colorSequence.map(function(c){return '<div class="seq-item"><div class="color-circle" style="background:'+c.hex+'"></div></div>';}).join('')+'</div>';
      setTimeout(function(){
        var shuffled=Games.shuffle(data.allColors);
        gameState.colorSeqData={shuffled:shuffled,idx:0,total:data.colorSequence.length,original:data.colorSequence};
        stage.innerHTML='<div class="game-instruction" id="cseq-inst">第1个颜色是什么？</div><div class="game-grid">'+shuffled.map(function(c,i){return '<div class="game-tile tile-large" onclick="GameEngine.tapColorSeq('+i+')"><div class="color-circle" style="background:'+c.hex+';width:80%;height:80%"></div></div>';}).join('')+'</div>';
      },data.seqTime);
      return;
    }
    if(data.positionTarget){
      stage.innerHTML='<div class="game-instruction">📍 记住 '+data.positionTarget.label+' 的位置！</div><div class="game-grid">'+data.tiles.map(function(t,i){return '<div class="game-tile tile-large" style="pointer-events:none"><img src="'+t.img+'" style="opacity:'+(i===data.positionTarget.idx?1:0.2)+'"></div>';}).join('')+'</div>';
      setTimeout(function(){
        stage.innerHTML='<div class="game-instruction">📍 '+data.positionTarget.label+' 在哪里？</div><div class="game-grid">'+data.tiles.map(function(t,i){return '<div class="game-tile tile-large" onclick="GameEngine.tapPosition('+i+')"><img src="'+t.img+'"></div>';}).join('')+'</div>';
      },data.posShowTime);
      return;
    }
    if(data.memoryMatch){
      memFlipIdx=null;memLocked=false;memMatched=new Set();gameState.matchedPairs=0;
      stage.innerHTML='<div class="game-instruction">'+data.instruction+'</div><div class="game-grid mem-grid">'+data.tiles.map(function(t,i){
        return '<div class="mem-card" onclick="GameEngine.flipCard('+i+')" data-idx="'+i+'"><div class="mem-card-inner"><div class="mem-card-back">❓</div><div class="mem-card-front"><img src="'+t.img+'"></div></div></div>';
      }).join('')+'</div>';
      return;
    }
    if(data.sort){gameState.selectedForSort=[];gameState.sortCurrent=[].concat(data.tiles);drawSortTiles(stage,data);return;}
    if(data.readAlong){stage.innerHTML='<div class="game-instruction">'+data.instruction+'</div><div class="read-along-box"><p class="read-along-text">'+data.readAlong+'</p></div><button class="btn btn-primary btn-xl" onclick="GameEngine.finishReadAlong()" style="margin-top:20px">✅ 我读完了！</button>';return;}
    if(data.pattern){
      stage.innerHTML='<div class="game-instruction">'+data.instruction+'</div><div class="pattern-row">'+data.pattern.map(function(s){return '<span class="pattern-item">'+s+'</span>';}).join('')+'<span class="pattern-item pattern-answer">？</span></div><div class="game-grid">'+data.tiles.map(function(t,i){return '<div class="game-tile tile-large" onclick="GameEngine.tapTile('+i+')"><span style="font-size:32px">'+t.label+'</span></div>';}).join('')+'</div>';
      return;
    }
    if(data.soundAnimal){setTimeout(function(){AudioEngine.playAnimal(data.soundAnimal.name);},600);}
    var html='<div class="game-instruction">'+(data.instruction||'')+'</div>';
    if(data.tiles&&data.tiles.length){
      html+='<div class="game-grid" id="game-tiles">';
      html+=data.tiles.map(function(t,i){
        if(t.img)return '<div class="game-tile tile-large" onclick="GameEngine.tapTile('+i+')" '+(t.style?'style="'+t.style+'"':'')+'><img src="'+t.img+'" alt="'+(t.label||'')+'"></div>';
        return '<div class="game-tile tile-large tile-text" onclick="GameEngine.tapTile('+i+')"><span>'+t.label+'</span></div>';
      }).join('');
      html+='</div>';
    }
    stage.innerHTML=html;
  }
  var memFlipIdx=null,memLocked=false,memMatched=new Set();
  function flipCard(i){
    if(memLocked||memMatched.has(i)||gameState.phase!=='playing')return;
    AudioEngine.uiClick();
    var card=document.querySelector('.mem-card[data-idx="'+i+'"]');if(!card)return;
    card.classList.add('flipped');
    if(memFlipIdx===null){memFlipIdx=i;}
    else{
      memLocked=true;
      var a=gameState.data.tiles[memFlipIdx],b=gameState.data.tiles[i];
      if(a.name===b.name&&memFlipIdx!==i){
        setTimeout(function(){
          document.querySelectorAll('.mem-card[data-idx="'+memFlipIdx+'"],.mem-card[data-idx="'+i+'"]').forEach(function(c){c.classList.add('matched');});
          memMatched.add(memFlipIdx);memMatched.add(i);gameState.matchedPairs++;
          score+=10;document.getElementById('game-score').textContent=score;
          AudioEngine.uiCorrect();AudioEngine.sfxStar();memFlipIdx=null;memLocked=false;
          if(gameState.matchedPairs>=gameState.data.pairCount)setTimeout(function(){win();},500);
        },300);
      }else{
        setTimeout(function(){
          document.querySelectorAll('.mem-card[data-idx="'+memFlipIdx+'"],.mem-card[data-idx="'+i+'"]').forEach(function(c){c.classList.remove('flipped');});
          memFlipIdx=null;memLocked=false;lives--;updateLives();AudioEngine.uiWrong();
          if(lives<=0)setTimeout(function(){fail();},300);
        },700);
      }
    }
  }
  function drawSortTiles(stage,data){
    stage.innerHTML='<div class="game-instruction">'+data.instruction+'</div><div class="sort-area" id="sort-area">'+gameState.sortCurrent.map(function(t,i){
      return '<div class="sort-tile '+(gameState.selectedForSort.indexOf(i)>=0?'sort-selected':'')+'" draggable="true" data-sidx="'+i+'" onclick="GameEngine.tapSort('+i+')">'+t.label+'</div>';
    }).join('')+'</div><div class="sort-current">已选：'+gameState.selectedForSort.map(function(i){return gameState.sortCurrent[i].label;}).join(' ')+'</div><button class="btn btn-primary" onclick="GameEngine.submitSort()" style="margin-top:12px"'+(gameState.selectedForSort.length<data.correctOrder.length?' disabled style="opacity:0.5;margin-top:12px"':'')+'>确认排列</button>';
  }
  function tapSort(i){
    if(gameState.phase!=='playing')return;AudioEngine.uiClick();
    var idx=gameState.selectedForSort.indexOf(i);
    if(idx>=0)gameState.selectedForSort.splice(idx,1);else gameState.selectedForSort.push(i);
    drawSortTiles(document.getElementById('game-stage'),gameState.data);
  }
  function submitSort(){
    if(gameState.phase!=='playing')return;
    var userOrder=gameState.selectedForSort.map(function(i){return gameState.sortCurrent[i].label;});
    if(JSON.stringify(userOrder)===JSON.stringify(gameState.data.correctOrder)){
      AudioEngine.uiCorrect();score+=20;document.getElementById('game-score').textContent=score;win();
    }else{
      AudioEngine.uiWrong();lives--;updateLives();
      if(lives<=0)setTimeout(function(){fail();},300);
      else{gameState.selectedForSort=[];drawSortTiles(document.getElementById('game-stage'),gameState.data);}
    }
  }
  function tapSeq(i){
    if(gameState.phase!=='playing'||!gameState.seqData)return;
    var sd=gameState.seqData;var tile=document.querySelectorAll('#game-stage .game-tile');
    if(sd.shuffled[i].name===sd.original[sd.idx].name){
      AudioEngine.uiCorrect();if(tile[i])tile[i].classList.add('correct');
      score+=5;document.getElementById('game-score').textContent=score;sd.idx++;
      if(sd.idx>=sd.total)setTimeout(function(){win();},500);
      else setTimeout(function(){var el=document.getElementById('seq-inst');if(el)el.textContent='第'+(sd.idx+1)+'个是什么？';},400);
    }else{AudioEngine.uiWrong();if(tile[i])tile[i].classList.add('wrong');lives--;updateLives();if(lives<=0)setTimeout(function(){fail();},300);}
  }
  function tapColorSeq(i){
    if(gameState.phase!=='playing'||!gameState.colorSeqData)return;
    var cd=gameState.colorSeqData;var tile=document.querySelectorAll('#game-stage .game-tile');
    if(cd.shuffled[i].name===cd.original[cd.idx].name){
      AudioEngine.uiCorrect();if(tile[i])tile[i].classList.add('correct');
      score+=5;document.getElementById('game-score').textContent=score;cd.idx++;
      if(cd.idx>=cd.total)setTimeout(function(){win();},500);
      else setTimeout(function(){var el=document.getElementById('cseq-inst');if(el)el.textContent='第'+(cd.idx+1)+'个颜色是什么？';},400);
    }else{AudioEngine.uiWrong();if(tile[i])tile[i].classList.add('wrong');lives--;updateLives();if(lives<=0)setTimeout(function(){fail();},300);}
  }
  function tapPosition(i){
    if(gameState.phase!=='playing')return;
    var tilesEl=document.querySelectorAll('#game-stage .game-tile');
    if(i===gameState.data.positionTarget.idx){AudioEngine.uiCorrect();if(tilesEl[i])tilesEl[i].classList.add('correct');score+=15;document.getElementById('game-score').textContent=score;setTimeout(function(){win();},500);}
    else{AudioEngine.uiWrong();if(tilesEl[i])tilesEl[i].classList.add('wrong');lives--;updateLives();if(lives<=0)setTimeout(function(){fail();},300);}
  }
  function tapTile(i){
    if(gameState.phase!=='playing')return;
    var data=gameState.data;var tile=data.tiles[i];if(!tile)return;
    var tilesEl=document.querySelectorAll('#game-tiles .game-tile');
    if(tile.correct){
      AudioEngine.uiCorrect();if(tilesEl[i])tilesEl[i].classList.add('correct');
      gameState.correctCount++;score+=10;document.getElementById('game-score').textContent=score;
      consecutiveCorrect++;consecutiveWrong=0;checkDifficulty();
      setTimeout(function(){if(tilesEl[i])tilesEl[i].style.pointerEvents='none';},300);
      if(gameState.correctCount>=gameState.totalCorrect)setTimeout(function(){win();},500);
    }else{
      AudioEngine.uiWrong();if(tilesEl[i])tilesEl[i].classList.add('wrong');
      lives--;updateLives();consecutiveWrong++;consecutiveCorrect=0;checkDifficulty();
      setTimeout(function(){if(tilesEl[i])tilesEl[i].classList.remove('wrong');},400);
      if(lives<=0)setTimeout(function(){fail();},500);
    }
  }
  function finishReadAlong(){AudioEngine.uiConfirm();score+=20;document.getElementById('game-score').textContent=score;win();}
  function checkDifficulty(){
    if(consecutiveCorrect>=3&&difficulty<10){difficulty++;document.getElementById('game-lv').textContent=difficulty;consecutiveCorrect=0;AudioEngine.sfxLevelUp();}
    else if(consecutiveWrong>=2&&difficulty>1){difficulty--;document.getElementById('game-lv').textContent=difficulty;consecutiveWrong=0;}
  }
  function win(){
    gameState.phase='done';AudioEngine.uiWin();AudioEngine.bgmStop();
    var starVal=lives>=3?3:lives===2?2:1;
    var expVal=10+difficulty*2;
    document.getElementById('reward-stars').textContent='⭐'.repeat(starVal)+'☆'.repeat(3-starVal);
    document.getElementById('reward-title').textContent=['太棒了！🎉','真厉害！💪','好极了！👏','了不起！🌟'][Games.randInt(0,3)];
    document.getElementById('reward-msg').textContent=(currentGame?currentGame.name:'游戏')+' 完成！';
    document.getElementById('reward-exp-val').textContent=expVal;
    document.getElementById('reward-star-val').textContent=starVal;
    App.addExp(currentAbility,expVal);
    document.getElementById('overlay-reward').style.display='flex';
    spawnConfetti();
  }
  function fail(){
    gameState.phase='done';AudioEngine.uiLose();AudioEngine.bgmStop();
    document.getElementById('fail-buttons').innerHTML='<button class="btn btn-primary btn-xl" onclick="GameEngine.restart()" style="margin:8px">🔄 再试一次</button><button class="btn btn-secondary btn-xl" onclick="GameEngine.skipDifficulty()" style="margin:8px">降低难度</button>';
    document.getElementById('overlay-fail').style.display='flex';
  }
  function skipDifficulty(){AudioEngine.uiClick();document.getElementById('overlay-fail').style.display='none';if(difficulty>1)difficulty--;lives=3;updateLives();loadLevel();}
  function nextLevel(){AudioEngine.uiClick();document.getElementById('overlay-reward').style.display='none';clearConfetti();gameState.level++;document.getElementById('game-lv').textContent=gameState.level;loadLevel();}
  function restart(){AudioEngine.uiClick();document.getElementById('overlay-fail').style.display='none';lives=3;updateLives();loadLevel();}
  function exit(){AudioEngine.uiBack();document.getElementById('overlay-reward').style.display='none';document.getElementById('overlay-fail').style.display='none';document.getElementById('pause-overlay').style.display='none';clearConfetti();AudioEngine.bgmStart();App.goBack();}
  function pauseGame(){
    if(gameState&&gameState.phase==='playing'){
      gameState.phase='paused';AudioEngine.sfxPause();
      document.getElementById('pause-overlay').style.display='flex';
    }
  }
  function resumeGame(){
    if(gameState&&gameState.phase==='paused'){
      gameState.phase='playing';AudioEngine.sfxResume();
      document.getElementById('pause-overlay').style.display='none';
    }
  }
  function spawnConfetti(){
    var c=document.getElementById('confetti-container');if(!c)return;
    c.innerHTML='';c.style.display='block';
    var colors=['#FF6B6B','#4ECDC4','#FFE66D','#A78BFA','#FB923C','#34D399'];
    for(var i=0;i<40;i++){
      var p=document.createElement('div');p.className='confetti-piece';
      p.style.left=Math.random()*100+'%';p.style.background=colors[Math.floor(Math.random()*colors.length)];
      p.style.animationDelay=Math.random()*2+'s';p.style.animationDuration=(1.5+Math.random()*2)+'s';
      c.appendChild(p);
    }
  }
  function clearConfetti(){var c=document.getElementById('confetti-container');if(c){c.innerHTML='';c.style.display='none';}}
  function updateLives(){document.getElementById('game-lives').innerHTML=Array(lives).fill('❤️').join('')+Array(Math.max(0,3-lives)).fill('🤍').join('');}
  var storyPhaseData=null;
  function startReadingGame(engine){
    AudioEngine.bgmStop();AudioEngine.uiClick();
    var ctx={difficulty:Math.floor(state.abilities.reading/10),readingLevel:getReadingLevel()};
    var data=Games.engines[engine](ctx);
    gameState={ability:'reading',engine:engine,data:data,totalLevels:3,currentLevel:0,score:0,lives:3,phase:'story',correctThisLevel:0};
    storyPhaseData=data;
    var el=document.getElementById('game-stage');
    el.innerHTML='<div class="reading-story-view"><div class="reading-story-title">'+(data.storyTitle||'')+'</div><div class="reading-story-text">'+(data.storyText||'')+'</div>'+(data.autoSpeak?'<button class="btn btn-primary" onclick="App.speakStory()">\ud83d\udd0a 听故事</button>':'')+'<button class="btn btn-primary" onclick="App.startQuizFromStory()">开始答题 \u2192</button></div>';
    document.getElementById('game-instruction').textContent=data.storyTitle||'阅读';
    document.getElementById('game-level').textContent='故事';
    document.getElementById('game-score').textContent='0';
    document.getElementById('game-lives').innerHTML=Array(3).fill('\u2764\ufe0f').join('');
    document.getElementById('game-pause-btn').style.display='none';
    show('screen-game');
    if(data.autoSpeak&&data.storyText){AudioEngine.speak(data.storyText);}
  }
  function speakStory(){if(storyPhaseData&&storyPhaseData.storyText){AudioEngine.speak(storyPhaseData.storyText);}}
  function startQuizFromStory(){AudioEngine.uiClick();if(!gameState||!gameState.data)return;gameState.phase='playing';document.getElementById('game-pause-btn').style.display='';loadLevel();}
  function clearConfetti2(){var c=document.getElementById('confetti-container');if(c){c.innerHTML='';c.style.display='none';}}
  return{openAbility:openAbility,start:start,tapSeq:tapSeq,tapColorSeq:tapColorSeq,tapPosition:tapPosition,flipCard:flipCard,tapSort:tapSort,submitSort:submitSort,finishReadAlong:finishReadAlong,nextLevel:nextLevel,restart:restart,skipDifficulty:skipDifficulty,exit:exit,pauseGame:pauseGame,resumeGame:resumeGame,speakStory:speakStory,startQuizFromStory:startQuizFromStory};
})();

var StoryPlayer=(function(){
  var stories=[
    {title:'小兔子的冒险',age:'3岁',pages:[
      {img:'../assets/images/characters/rabbit.png',text:'小兔子住在绿色的森林里。'},
      {img:'../assets/images/characters/bear.png',text:'一天，小兔子遇到了好朋友小熊。'},
      {img:'../assets/images/items/tree.png',text:'他们一起在大树下玩耍。'},
      {img:'../assets/images/items/flower.png',text:'小兔子采了一朵漂亮的花送给妈妈。'},
      {img:'../assets/images/characters/rabbit.png',text:'妈妈说："你真是个好孩子！"'},
    ]},
    {title:'小熊的生日',age:'4岁',pages:[
      {img:'../assets/images/characters/bear.png',text:'今天是小熊的生日！'},
      {img:'../assets/images/items/star.png',text:'朋友们送了好多礼物。'},
      {img:'../assets/images/characters/cat_avatar.png',text:'小猫送了一条围巾。'},
      {img:'../assets/images/characters/dog_avatar.png',text:'小狗送了一个球。'},
      {img:'../assets/images/items/flower.png',text:'大家一起唱生日歌，好开心！'},
    ]},
    {title:'猫咪钓鱼',age:'5岁',pages:[
      {img:'../assets/images/characters/cat.png',text:'猫咪带着鱼竿去河边。'},
      {img:'../assets/images/characters/bird.png',text:'小鸟在天上飞来飞去。'},
      {img:'../assets/images/items/tree.png',text:'河边有好多大树。'},
      {img:'../assets/images/items/flower.png',text:'猫咪看到一朵花，开心极了。'},
      {img:'../assets/images/characters/cat.png',text:'猫咪钓到了一条大鱼！'},
    ]},
  ];
  var currentStory=0,currentPage=0;
  function play(idx){AudioEngine.uiClick();currentStory=idx;currentPage=0;document.getElementById('story-title').textContent=stories[idx].title;render();App.show('screen-story-reader');readPage();}
  function render(){
    var p=stories[currentStory].pages[currentPage];
    var el=document.getElementById('story-reader');
    el.innerHTML='<img class="story-page-img" src="'+p.img+'" onerror="this.style.display=\'none\'"><p class="story-page-text">'+p.text+'</p>';
    el.style.opacity=0;requestAnimationFrame(function(){el.style.transition='opacity 0.4s';el.style.opacity=1;});
    document.getElementById('story-prev').style.visibility=currentPage===0?'hidden':'visible';
    document.getElementById('story-next').textContent=currentPage===stories[currentStory].pages.length-1?'读完了！🎉':'下一页';
  }
  function readPage(){var p=stories[currentStory].pages[currentPage];AudioEngine.speak(p.text);}
  function next(){AudioEngine.uiClick();var s=stories[currentStory];if(currentPage<s.pages.length-1){currentPage++;render();readPage();}else{speechSynthesis.cancel();App.nav('story');}}
  function prev(){AudioEngine.uiBack();speechSynthesis.cancel();if(currentPage>0){currentPage--;render();readPage();}}
  return{play:play,next:next,prev:prev};
})();

document.addEventListener('DOMContentLoaded',function(){setTimeout(function(){App.goHome();},2500);});