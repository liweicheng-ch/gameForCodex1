const Games = (() => {
  const IMG = '../assets/images';
  const QB = QuestionBank;
  const catalog = {
    attention: [
      { id: 'find_target', name: '找一找', icon: '🎯', desc: '找到指定动物', engine: 'findTarget' },
      { id: 'find_difference', name: '找不同', icon: '🔍', desc: '找出不一样的', engine: 'findDiff' },
      { id: 'visual_tracking', name: '视觉追踪', icon: '👁️', desc: '追踪移动目标', engine: 'visualTrack' },
      { id: 'eliminate_noise', name: '消除干扰', icon: '🚫', desc: '只选正确的类别', engine: 'eliminateNoise' },
      { id: 'quick_find', name: '快速闪现', icon: '⚡', desc: '记住出现过什么', engine: 'quickFind' },
    ],
    memory: [
      { id: 'memory_match', name: '翻牌配对', icon: '🃏', desc: '找到相同的两张牌', engine: 'memoryMatch' },
      { id: 'memory_sequence', name: '顺序记忆', icon: '🔢', desc: '记住出现顺序', engine: 'memorySequence' },
      { id: 'memory_position', name: '位置记忆', icon: '📍', desc: '记住位置', engine: 'memoryPosition' },
      { id: 'memory_color', name: '颜色记忆', icon: '🌈', desc: '记住颜色序列', engine: 'memoryColor' },
      { id: 'memory_story', name: '故事记忆', icon: '📚', desc: '回忆故事细节', engine: 'memoryStory' },
    ],
    logic: [
      { id: 'pattern_find', name: '找规律', icon: '🔄', desc: '找出下一个', engine: 'patternFind' },
      { id: 'sort_order', name: '排序', icon: '📊', desc: '从小到大排列', engine: 'sortOrder' },
      { id: 'classify', name: '分类', icon: '📦', desc: '把东西分类', engine: 'classifyGame' },
      { id: 'cause_effect', name: '因果推理', icon: '🔗', desc: '为什么会这样', engine: 'causeEffect' },
      { id: 'shape_match', name: '形状匹配', icon: '🔷', desc: '找到对应形状', engine: 'shapeMatch' },
    ],
    reading: [
      { id: 'word_image', name: '看图识字', icon: '🖼️', desc: '图片配对文字', engine: 'wordImage' },
      { id: 'sentence_order', name: '句子排序', icon: '📝', desc: '把句子排好', engine: 'sentenceOrder' },
      { id: 'listen_choose', name: '听选图片', icon: '🎧', desc: '听到后选择', engine: 'listenChoose' },
      { id: 'reading_quiz', name: '阅读理解', icon: '📖', desc: '读文章回答问题', engine: 'readingQuiz' },
      { id: 'story_listen', name: '听故事', icon: '🔊', desc: '听故事选答案', engine: 'storyListen' },
      { id: 'story_sequence', name: '故事排序', icon: '🔢', desc: '按顺序排列事件', engine: 'storySequence' },
      { id: 'story_character', name: '人物判断', icon: '👤', desc: '谁做了什么', engine: 'storyCharacter' },
      { id: 'story_cause', name: '因果推理', icon: '🔗', desc: '为什么会这样', engine: 'storyCause' },
    ],
  };
  const animals = [
    { name: 'cat', label: '小猫', img: IMG+'/characters/cat.png' },
    { name: 'dog', label: '小狗', img: IMG+'/characters/dog.png' },
    { name: 'bird', label: '小鸟', img: IMG+'/characters/bird.png' },
    { name: 'cow', label: '小牛', img: IMG+'/characters/cow.png' },
    { name: 'sheep', label: '绵羊', img: IMG+'/characters/sheep.png' },
    { name: 'duck', label: '鸭子', img: IMG+'/characters/duck.png' },
    { name: 'lion', label: '狮子', img: IMG+'/characters/lion.png' },
    { name: 'tiger', label: '老虎', img: IMG+'/characters/tiger.png' },
    { name: 'elephant', label: '大象', img: IMG+'/characters/elephant.png' },
  ];
  const items = [
    { name: 'apple', label: '苹果', img: IMG+'/items/apple.png', cat: 'fruit' },
    { name: 'banana', label: '香蕉', img: IMG+'/items/banana.png', cat: 'fruit' },
    { name: 'car', label: '汽车', img: IMG+'/items/car.png', cat: 'vehicle' },
    { name: 'ball', label: '皮球', img: IMG+'/items/ball.png', cat: 'toy' },
    { name: 'flower', label: '花朵', img: IMG+'/items/flower.png', cat: 'nature' },
    { name: 'star', label: '星星', img: IMG+'/items/star.png', cat: 'nature' },
    { name: 'tree', label: '大树', img: IMG+'/items/tree.png', cat: 'nature' },
    { name: 'house', label: '房子', img: IMG+'/items/house.png', cat: 'building' },
  ];
  const shapes = [
    { name: 'circle_red', label: '红色圆', img: IMG+'/items/circle_red.png' },
    { name: 'square_blue', label: '蓝色方', img: IMG+'/items/square_blue.png' },
    { name: 'triangle_green', label: '绿色三角', img: IMG+'/items/triangle_green.png' },
    { name: 'diamond_orange', label: '橙色菱形', img: IMG+'/items/diamond_orange.png' },
  ];
  function shuffle(a){var b=[...a];for(var i=b.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=b[i];b[i]=b[j];b[j]=t;}return b;}
  function pick(a,n){return shuffle(a).slice(0,n);}
  function randInt(m,x){return Math.floor(Math.random()*(x-m+1))+m;}
  function pickQ(b){return b[randInt(0,b.length-1)];}
  var engines = {
    findTarget: function(ctx){
      var count=Math.min(3+ctx.difficulty,9);
      var target=animals[randInt(0,animals.length-1)];
      var others=shuffle(animals.filter(function(a){return a.name!==target.name;}));
      var pool=[target].concat(others.slice(0,count-1));
      return { instruction:'找到 '+target.label, tiles:shuffle(pool).map(function(a){return {img:a.img,label:a.label,correct:a.name===target.name};}), correctCount:1 };
    },
    findDiff: function(ctx){
      var count=Math.min(4+ctx.difficulty,9);
      var base=animals[randInt(0,animals.length-1)];
      var diffIdx=randInt(0,count-1);
      return { instruction:'找出不一样的', tiles:Array.from({length:count},function(_,i){return {img:base.img,label:base.label,correct:i===diffIdx,style:i===diffIdx?'filter:hue-rotate(120deg) brightness(1.3)':''};}), correctCount:1 };
    },
    visualTrack: function(ctx){
      var count=Math.min(3+ctx.difficulty,6);
      var targetIdx=randInt(0,count-1);
      var target=animals[randInt(0,animals.length-1)];
      var distractors=shuffle(animals.filter(function(a){return a.name!==target.name;}));
      var tiles=[];var dIdx=0;
      for(var i=0;i<count;i++){if(i===targetIdx)tiles.push({img:target.img,label:target.label,correct:true});else{tiles.push({img:distractors[dIdx%distractors.length].img,label:'',correct:false});dIdx++;}}
      return { instruction:'记住 '+target.label+' 的位置', tiles:tiles, correctCount:1, tracking:true, showTime:Math.max(1000,3000-ctx.difficulty*250), targetLabel:target.label };
    },
    eliminateNoise: function(ctx){
      var cats=['fruit','vehicle','toy','nature'];
      var targetCat=cats[randInt(0,cats.length-1)];
      var catLabel={fruit:'水果',vehicle:'交通工具',toy:'玩具',nature:'自然物品'}[targetCat];
      var need=Math.min(3+ctx.difficulty,8);
      var pool=items.filter(function(i){return i.cat===targetCat;});
      var others=items.filter(function(i){return i.cat!==targetCat;});
      var correct=pick(pool,Math.min(pool.length,Math.ceil(need/2)));
      var wrong=pick(others,need-correct.length);
      var all=shuffle(correct.concat(wrong));
      return { instruction:'只找 '+catLabel, tiles:all.map(function(a){return {img:a.img,label:a.label,correct:a.cat===targetCat};}), correctCount:correct.length };
    },
    quickFind: function(ctx){
      var count=Math.min(2+ctx.difficulty,5);
      var shown=pick(animals,count);
      var options=pick(animals,Math.min(count+3,animals.length));
      if(!options.find(function(o){return shown.some(function(s){return s.name===o.name;});}))options[0]=shown[0];
      return { instruction:'看看出现了什么，然后点对！', tiles:options.map(function(a){return {img:a.img,label:a.label,correct:shown.some(function(s){return s.name===a.name;})};}), correctCount:shown.length, flashCards:shown, flashTime:Math.max(1000,2500-ctx.difficulty*200) };
    },
    memoryMatch: function(ctx){
      var pairCount=Math.min(2+ctx.difficulty,6);
      var chosen=pick(animals,pairCount);
      var pairs=chosen.reduce(function(acc,a){acc.push({name:a.name,img:a.img,label:a.label});acc.push({name:a.name,img:a.img,label:a.label});return acc;},[]);
      return { instruction:'翻牌找到配对', tiles:shuffle(pairs).map(function(a,i){return {name:a.name,img:a.img,label:a.label,idx:i};}), memoryMatch:true, pairCount:pairCount };
    },
    memorySequence: function(ctx){
      var len=Math.min(2+ctx.difficulty,6);
      var seq=pick(animals,len);
      return { instruction:'记住顺序', sequence:seq, seqTime:Math.max(1200,3000-ctx.difficulty*200), correctCount:len };
    },
    memoryPosition: function(ctx){
      var count=Math.min(3+ctx.difficulty,8);
      var target=animals[randInt(0,animals.length-1)];
      var targetIdx=randInt(0,count-1);
      var distractors=shuffle(animals.filter(function(a){return a.name!==target.name;}));
      var tiles=[];var dIdx=0;
      for(var i=0;i<count;i++){if(i===targetIdx)tiles.push({img:target.img,label:target.label,correct:true,idx:i});else{tiles.push({img:distractors[dIdx%distractors.length].img,label:'',correct:false,idx:i});dIdx++;}}
      return { instruction:'记住 '+target.label+' 的位置', tiles:tiles, correctCount:1, positionTarget:{label:target.label,idx:targetIdx}, posShowTime:Math.max(1000,2500-ctx.difficulty*200) };
    },
    memoryColor: function(ctx){
      var allColors=[{name:'red',label:'红色',hex:'#E53935'},{name:'blue',label:'蓝色',hex:'#1E88E5'},{name:'green',label:'绿色',hex:'#43A047'},{name:'yellow',label:'黄色',hex:'#FDD835'},{name:'purple',label:'紫色',hex:'#8E24AA'},{name:'orange',label:'橙色',hex:'#FB8C00'}];
      var len=Math.min(2+ctx.difficulty,5);
      var seq=pick(allColors,len);
      return { instruction:'记住颜色顺序', colorSequence:seq, allColors:allColors, seqTime:Math.max(1200,2800-ctx.difficulty*200), correctCount:len };
    },
    memoryStory: function(ctx){ var q=pickQ(QB.memoryStory); return { instruction:q.q, tiles:shuffle(q.opts).map(function(o){return {label:o,correct:o===q.a,textOnly:true};}), correctCount:1 }; },
    patternFind: function(ctx){ var p=pickQ(QB.patternFind); return { instruction:'下一个是什么？', pattern:p.seq, tiles:p.opts.map(function(o){return {label:o,correct:o===p.ans,textOnly:true};}), correctCount:1 }; },
    sortOrder: function(ctx){
      var sizeItems=[{label:'🐜',size:1},{label:'🐱',size:2},{label:'🐕',size:3},{label:'🚗',size:4},{label:'🏠',size:5}];
      var count=Math.min(3+ctx.difficulty,5);
      var picked=shuffle(sizeItems).slice(0,count);
      var sortedAsc=[].concat(picked).sort(function(a,b){return a.size-b.size;});
      return { instruction:'从小到大排列', tiles:picked.map(function(s){return {label:s.label,size:s.size,textOnly:true};}), correctOrder:sortedAsc.map(function(s){return s.label;}), sort:true, correctCount:count };
    },
    classifyGame: function(ctx){
      var cats=[{cat:'水果',items:['🍎','🍌','🍊','🍇']},{cat:'动物',items:['🐱','🐶','🐰','🐻']},{cat:'交通工具',items:['🚗','🚌','✈️','🚢']}];
      var c=cats[randInt(0,cats.length-1)];
      var correctOpts=pick(c.items,3);
      var wrongPool=cats.filter(function(x){return x.cat!==c.cat;}).reduce(function(a,x){return a.concat(x.items);},[]);
      var wrongOpts=pick(wrongPool,3);
      var all=shuffle(correctOpts.map(function(o){return {label:o,correct:true,textOnly:true};}).concat(wrongOpts.map(function(o){return {label:o,correct:false,textOnly:true};})));
      return { instruction:'选出'+c.cat, tiles:all, correctCount:3 };
    },
    causeEffect: function(ctx){ var q=pickQ(QB.causeEffect); return { instruction:q.q, tiles:shuffle(q.opts).map(function(o){return {label:o,correct:o===q.a,textOnly:true};}), correctCount:1 }; },
    shapeMatch: function(ctx){
      var target=shapes[randInt(0,shapes.length-1)];
      var pool=pick(shapes,4);
      if(!pool.find(function(s){return s.name===target.name;}))pool[0]=target;
      return { instruction:'找到 '+target.label, tiles:shuffle(pool).map(function(s){return {img:s.img,label:s.label,correct:s.name===target.name};}), correctCount:1 };
    },
    wordImage: function(ctx){
      var pairs=[{word:'猫',img:IMG+'/characters/cat.png'},{word:'狗',img:IMG+'/characters/dog.png'},{word:'鸟',img:IMG+'/characters/bird.png'},{word:'牛',img:IMG+'/characters/cow.png'},{word:'羊',img:IMG+'/characters/sheep.png'},{word:'鸭',img:IMG+'/characters/duck.png'}];
      var target=pairs[randInt(0,pairs.length-1)];
      var others=pairs.filter(function(p){return p.word!==target.word;});
      var opts=shuffle([target].concat(pick(others,2)));
      return { instruction:'哪个是"'+target.word+'"？', tiles:opts.map(function(p){return {img:p.img,label:p.word,correct:p.word===target.word};}), correctCount:1 };
    },
    sentenceOrder: function(ctx){
      var sentences=[{parts:['小猫','爱吃','鱼']},{parts:['今天','天气','好']},{parts:['小鸟','在飞']},{parts:['我爱','我的','家']},{parts:['花儿','真','漂亮']}];
      var s=sentences[randInt(0,sentences.length-1)];
      return { instruction:'排成完整的句子', tiles:shuffle(s.parts).map(function(p){return {label:p,textOnly:true,correct:true};}), correctOrder:s.parts, sort:true, sortText:true, correctCount:s.parts.length };
    },
    listenChoose: function(ctx){
      var target=animals[randInt(0,animals.length-1)];
      var opts=pick(animals,4);
      if(!opts.find(function(a){return a.name===target.name;}))opts[0]=target;
      return { instruction:'听！这是什么动物？🔊', tiles:shuffle(opts).map(function(a){return {img:a.img,label:a.label,correct:a.name===target.name};}), correctCount:1, soundAnimal:target };
    },
    simpleStory: function(ctx){ var q=pickQ(QB.simpleStory); return { instruction:q.q, tiles:shuffle(q.opts).map(function(o){return {label:o,correct:o===q.a,textOnly:true};}), correctCount:1 }; },
    readAlong: function(ctx){ var s=pickQ(QB.readAlong); return { instruction:'跟我读：「'+s+'」', tiles:[], readAlong:s, correctCount:0 }; },
    readingQuiz: function(ctx){
      var lv=ctx.readingLevel||'A';
      var pool=ReadingContent.filter(function(a){return a.level===lv;});
      var art=pool[randInt(0,pool.length-1)];
      var qi=randInt(0,art.questions.length-1);
      var q=art.questions[qi];
      return { instruction:q.q, storyTitle:art.title, storyText:art.text, tiles:shuffle(q.opts).map(function(o){return {label:o,correct:o===q.a,textOnly:true};}), correctCount:1, readingArticle:art };
    },
    storyListen: function(ctx){
      var lv=ctx.readingLevel||'A';
      var pool=ReadingContent.filter(function(a){return a.level===lv;});
      var art=pool[randInt(0,pool.length-1)];
      var qi=randInt(0,art.questions.length-1);
      var q=art.questions[qi];
      return { instruction:'听故事后回答：'+q.q, storyTitle:art.title, storyText:art.text, tiles:shuffle(q.opts).map(function(o){return {label:o,correct:o===q.a,textOnly:true};}), correctCount:1, readingArticle:art, autoSpeak:true };
    },
    storySequence: function(ctx){
      var lv=ctx.readingLevel||'A';
      var pool=ReadingContent.filter(function(a){return a.level===lv;});
      var art=pool[randInt(0,pool.length-1)];
      var sents=art.text.split(/[。！？]/).filter(function(s){return s.length>1;});
      var shuffled=shuffle(sents);
      return { instruction:'按故事顺序排列：', storyTitle:art.title, tiles:shuffled.map(function(s){return {label:s,textOnly:true,correct:true};}), correctOrder:sents, sort:true, sortText:true, correctCount:sents.length };
    },
    storyCharacter: function(ctx){
      var lv=ctx.readingLevel||'A';
      var pool=ReadingContent.filter(function(a){return a.level===lv;});
      var art=pool[randInt(0,pool.length-1)];
      var q=art.questions[randInt(0,art.questions.length-1)];
      return { instruction:q.q, storyTitle:art.title, storyText:art.text, tiles:shuffle(q.opts).map(function(o){return {label:o,correct:o===q.a,textOnly:true};}), correctCount:1, readingArticle:art };
    },
    storyCause: function(ctx){
      var lv=ctx.readingLevel||'A';
      var pool=ReadingContent.filter(function(a){return a.level===lv;});
      var art=pool[randInt(0,pool.length-1)];
      var q=art.questions[randInt(0,art.questions.length-1)];
      return { instruction:q.q, storyTitle:art.title, storyText:art.text, tiles:shuffle(q.opts).map(function(o){return {label:o,correct:o===q.a,textOnly:true};}), correctCount:1, readingArticle:art };
    },
  };
  return { catalog:catalog, animals:animals, items:items, shapes:shapes, engines:engines, shuffle:shuffle, pick:pick, randInt:randInt };
})();