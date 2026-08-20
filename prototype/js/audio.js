const AudioEngine = (() => {
  const cache = {};
  let masterVolume = 0.6;
  const BASE = '../assets/audio';

  function path(sub, name) { return BASE + '/' + sub + '/' + name; }

  function loadAudio(fullPath) {
    if (!cache[fullPath]) {
      cache[fullPath] = new Audio(fullPath);
      cache[fullPath].preload = 'auto';
    }
    return cache[fullPath];
  }

  function play(sub, name, vol) {
    try {
      const ext = name.endsWith('.wav') ? '' : '.ogg';
      const a = loadAudio(path(sub, name + ext));
      a.volume = (vol || 0.6) * masterVolume;
      a.currentTime = 0;
      a.play().catch(function() {});
    } catch(e) {}
  }

  function playSfx(name) {
    try {
      const a = loadAudio(path('sfx', name + '.wav'));
      a.volume = 0.5 * masterVolume;
      a.currentTime = 0;
      a.play().catch(function() {});
    } catch(e) {}
  }

  function playAnimal(animalName) {
    var map = {
      cat: 'cat_meow', dog: 'dog_woof', bird: 'bird_chirp',
      cow: 'cow_moo', sheep: 'sheep_baa', duck: 'duck_quack',
      lion: 'lion_roar', tiger: 'tiger_growl', elephant: 'elephant_trumpet'
    };
    var file = map[animalName] || 'cat_meow';
    playSfx(file);
  }

  function uiClick()    { play('ui', 'click_001', 0.4); }
  function uiBack()     { play('ui', 'back_001', 0.4); }
  function uiConfirm()  { play('ui', 'confirmation_001', 0.5); }
  function uiCorrect()  { play('ui', 'confirmation_002', 0.5); }
  function uiWrong()    { play('ui', 'close_001', 0.4); }
  function uiWin()      { play('ui', 'confirmation_003', 0.6); }
  function uiLose()     { play('ui', 'close_002', 0.5); }
  function sfxPause()   { playSfx('pause'); }
  function sfxResume()  { playSfx('resume'); }
  function sfxLevelUp() { playSfx('level_up'); }
  function sfxStar()    { playSfx('star_collect'); }
  function sfxHint()    { playSfx('hint'); }

  function bgmStart() {
    try {
      var a = loadAudio(path('sfx', 'bgm_loop.wav'));
      a.volume = 0.15 * masterVolume;
      a.loop = true;
      a.play().catch(function() {});
    } catch(e) {}
  }
  function bgmStop() {
    try {
      var a = cache[path('sfx', 'bgm_loop.wav')];
      if (a) { a.pause(); a.currentTime = 0; }
    } catch(e) {}
  }

  function speak(text, callback) {
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'zh-CN'; u.rate = 0.85; u.pitch = 1.2;
      u.volume = masterVolume;
      if (callback) u.onend = callback;
      speechSynthesis.speak(u);
    } catch(e) { if (callback) callback(); }
  }

  function setMasterVolume(v) { masterVolume = v; }

  return {
    play, playSfx, playAnimal,
    uiClick, uiBack, uiConfirm, uiCorrect, uiWrong, uiWin, uiLose,
    sfxPause, sfxResume, sfxLevelUp, sfxStar, sfxHint,
    bgmStart, bgmStop, speak, setMasterVolume
  };
})();