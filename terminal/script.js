// Terminal script (cleaned)
// Provides a simple command parser and an embedded black-and-white Snake overlay.

const possibleCommands = await fetch('./commands_data.json').then(r => r.json());
const asciiArt = await fetch('./hobbies_art.json').then(r => r.json());

const commandsMap = {};
possibleCommands.forEach(entry => {
  const parts = entry.split('::');
  const key = parts.shift();
  commandsMap[key] = parts.join('::') || '';
});

let cwd = '/';
const fs = {
  '/': ['about.txt','languages.txt','projects.html','social.html','technologies.html','education.html','services.html','hobbies.html']
};

const uptimeStart = Date.now();

const windowResolution = document.querySelector('#resolution');
const terminalWindow = document.querySelector('.terminal');
const terminalTop = document.querySelector('.terminal-top');
const terminalNewLine = document.querySelector('#terminal-new-line');
const terminalCommandInput = document.querySelector('.command-line');
const terminalBody = document.querySelector('.terminal-body');
const terminalResponseTemplate = document.querySelector('#terminal-response');
const vesionText = document.getElementById('version');

let lastUsedCommands = [];
let lastUsedCommandsIndex = null;
let isOnFullScreen = false;

function init(){
  const expand = document.getElementById('expand-dot');
  const red = document.getElementById('red-dot');
  const min = document.getElementById('minimize-dot');
  if (expand) expand.onclick = () => toggleFullscreen();
  if (red) red.onclick = () => location.href = 'https://YassineMouihate.com';
  if (min) min.onclick = () => location.href = 'https://YassineMouihate.com';

  if (windowResolution && terminalWindow) windowResolution.textContent = `${terminalWindow.clientWidth} x ${terminalWindow.clientHeight}`;
  window.addEventListener('resize', () => {
    if (terminalWindow && windowResolution) windowResolution.textContent = `${terminalWindow.clientWidth} x ${terminalWindow.clientHeight}`;
  });

  if (terminalCommandInput) {
    setupCmdDetector(terminalCommandInput);
    terminalCommandInput.addEventListener('keydown', (e) => handleEnterKey(e, terminalCommandInput));
  }
}

function handleEnterKey(e, inputNode){
  if (e.key === 'Enter'){
    inputNode.setAttribute('disabled', true);
    const cmd = inputNode.value?.trim();
    lastUsedCommands.push(cmd);
    lastUsedCommandsIndex = lastUsedCommands.length-1;
    const htmlTagRegex = /<\s*\/?\s*[a-zA-Z]+[^>]*>/g;
    if (typeof cmd === 'string' && htmlTagRegex.test(cmd)) location.href = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ&ab_channel=RickAstley';
    executeCommand(cmd);
    addNewTerminalLine();
  } else if (e.key === 'ArrowUp') navigateCommandHistory(-1, inputNode, 0);
  else if (e.key === 'ArrowDown') navigateCommandHistory(1, inputNode, lastUsedCommands.length-1);
}

function navigateCommandHistory(direction, node, stop){
  if (lastUsedCommandsIndex == null) return;
  node.value = lastUsedCommands[lastUsedCommandsIndex];
  if (checkValidCommand(node.value?.trim())) node.style.color = '#608ffc'; else node.style.color = 'white';
  if (lastUsedCommandsIndex === stop) return; lastUsedCommandsIndex += direction;
}

function executeCommand(userCmd){
  if (!userCmd) return;
  const terminalOutput = terminalResponseTemplate.content.cloneNode(true);
  const outNode = terminalOutput.querySelector('.terminal-text');
  const args = userCmd.split(/\s+/).filter(Boolean);
  const cmd = args.shift();

  function staticResponse(k){ if (commandsMap[k]) outNode.innerHTML = commandsMap[k]; else outNode.textContent = `${k}: command not found`; }

  switch(cmd){
    case '': break;
    case 'clear': terminalBody.innerHTML = ''; break;
    case 'exit':
    case 'poweroff': location.href = 'https://YassineMouihate.com'; break;
    case 'reboot': location.reload(); break;
    case 'help': staticResponse('help'); break;
    case 'ls': {
      const dir = args[0] || cwd; if (fs[dir]) outNode.innerHTML = fs[dir].map(f=>`<u>${f}</u>`).join(' '); else outNode.textContent = `ls: cannot access '${dir}': No such file or directory`;
    } break;
    case 'pwd': outNode.textContent = cwd; break;
    case 'cd': { const target = args[0] || '/'; if (target === '/' || fs[target]) { cwd = target; outNode.textContent=''; } else outNode.textContent = `cd: ${target}: No such file or directory`; } break;
    case 'cat': {
      if (args.length===0) outNode.textContent = 'Missing argument: filename (usage: cat <file>)'; else { const file = args[0]; const key = `cat ${file}`; if (commandsMap[key]) outNode.innerHTML = commandsMap[key]; else if (commandsMap['cat']) outNode.textContent = commandsMap['cat']; else outNode.textContent = `cat: ${file}: No such file or directory`; }
    } break;
    case 'echo': outNode.textContent = args.join(' '); break;
    case 'whoami': staticResponse('whoami'); break;
    case 'date': outNode.textContent = new Date().toString(); break;
    case 'uptime': { const uptimeSecs = Math.floor((Date.now()-uptimeStart)/1000); outNode.textContent = `up ${Math.floor(uptimeSecs/3600)}:${Math.floor((uptimeSecs%3600)/60)}:${uptimeSecs%60}`; } break;
    case 'ping': { const host = args[0] || 'localhost'; outNode.textContent = `Pinging ${host}...\nReply from ${host}: time=12ms`; } break;
    case 'history': outNode.innerHTML = lastUsedCommands.map((c,i)=>`${i+1}  ${c}`).join('<br>'); break;
    case 'node': outNode.textContent = 'v18.16.0 (simulated)'; break;
    case 'git': if (args[0] === '--version' || args[0] === 'version') outNode.textContent = 'git version 2.39.2'; else outNode.textContent = 'git: unknown command'; break;
    case 'sudo': if (args.join(' ') === 'rm -rf /') outNode.textContent = 'sudo: unable to remove /: Permission denied (simulated)'; else outNode.textContent = 'sudo: command not found'; break;
    case 'snake':
      outNode.innerHTML = 'Snake (WASD to move, R to restart, Esc to close)';
      // start the inline snake after the response has been appended to DOM
      setTimeout(()=> {
        // the appended response will be the last child of terminalBody
        const appended = terminalBody.lastElementChild;
        startInlineSnake(appended);
      }, 40);
      break;
    default: if (commandsMap[userCmd]) outNode.innerHTML = commandsMap[userCmd]; else if (commandsMap[cmd]) outNode.innerHTML = commandsMap[cmd]; else outNode.textContent = `${userCmd}: command not found`;
  }

  terminalBody.append(terminalOutput);
  setTimeout(()=> terminalWindow.scrollBy(0,9999),40);
}

function addNewTerminalLine(){
  const clone = terminalNewLine.content.cloneNode(true);
  const newInput = clone.querySelector('.command-line');
  newInput.addEventListener('keydown', (e)=> handleEnterKey(e, newInput));
  setupCmdDetector(newInput);
  terminalBody.append(clone);
  newInput.focus();
}

function setupCmdDetector(inputElement){
  inputElement.addEventListener('input', function(){
    if (checkValidCommand(inputElement.value?.trim())) inputElement.style.color = '#608ffc'; else inputElement.style.color = 'white';
  });
}

function checkValidCommand(userCmd){
  if (possibleCommands.find(cmd => cmd.split('::')[0] === userCmd?.trim())) return true; return false;
}

function toggleFullscreen(){
  isOnFullScreen = !isOnFullScreen;
  const styles = isOnFullScreen ? { terminalWindow: { height: '100dvh', width: '100vw', borderRadius: '0'}, terminalTop: { width:'100vw', top:'0', left:'0', borderRadius:'0' }, versionTextColor: 'white' } : { terminalWindow: { height:'80dvh', width:'85vw', borderRadius:'15px'}, terminalTop: { width:'85vw', top:'10dvh', left:'7.5vw', borderTopLeftRadius:'14px', borderTopRightRadius:'14px' }, versionTextColor: 'black' };
  Object.assign(terminalWindow.style, styles.terminalWindow); Object.assign(terminalTop.style, styles.terminalTop); if (vesionText) vesionText.style.color = styles.versionTextColor;
}

function wait(ms){ return new Promise(res=>setTimeout(res, ms)); }

/* Simple Snake (appears under the command output). Uses WASD, R to restart, Esc to close. */
function startInlineSnake(responseElement){
  if (!responseElement) return;
  // locate the container where to append the canvas
  const respBody = responseElement.classList && responseElement.classList.contains('terminal-response-body') ? responseElement : responseElement.closest('.terminal-response-body') || responseElement;
  // avoid creating multiple games inside same response
  if (respBody._snakeActive) return; respBody._snakeActive = true;

  // create wrapper and canvas
  const wrapper = document.createElement('div'); wrapper.style.marginTop = '8px'; wrapper.style.marginBottom = '8px';
  const canvas = document.createElement('canvas');
  const canvasSize = 200; canvas.width = canvasSize; canvas.height = canvasSize;
  canvas.style.background = '#000'; canvas.style.display = 'block'; canvas.style.imageRendering = 'pixelated';
  wrapper.appendChild(canvas);
  respBody.appendChild(wrapper);

  const ctx = canvas.getContext('2d');
  const grid = 12; const cell = canvasSize / grid;

  let snake = [{x:6,y:6}]; let vx = 0, vy = 0; let apple = {x:3,y:3}; let score = 0; let running = true; let gameOver = false;

  function randomPos(){ return { x: Math.floor(Math.random()*grid), y: Math.floor(Math.random()*grid) }; }
  function reset(){ snake = [{x:6,y:6}]; vx = 0; vy = 0; apple = randomPos(); score = 0; running = true; gameOver = false; draw(); }

  function step(){
    if (!running) return;
    const head = { x: (snake[0].x + vx + grid) % grid, y: (snake[0].y + vy + grid) % grid };
    // if no movement yet, don't move
    if (vx === 0 && vy === 0) return;
    // collision with self
    if (snake.some(s => s.x === head.x && s.y === head.y)){ gameOver = true; running = false; return; }
    snake.unshift(head);
    if (head.x === apple.x && head.y === apple.y){ score++; apple = randomPos(); } else snake.pop();
  }

  function draw(){
    ctx.fillStyle = '#000'; ctx.fillRect(0,0,canvas.width,canvas.height);
    // apple
    ctx.fillStyle = '#fff'; ctx.fillRect(apple.x*cell, apple.y*cell, cell-1, cell-1);
    // snake
    ctx.fillStyle = '#fff'; snake.forEach(s => ctx.fillRect(s.x*cell, s.y*cell, cell-1, cell-1));
    // score small text
    ctx.fillStyle = '#fff'; ctx.font = '12px monospace'; ctx.fillText('Score: '+score, 6, 12);
  }

  let interval = setInterval(()=>{ step(); draw(); if (gameOver){ ctx.fillStyle='#000'; ctx.fillRect(0,0,canvas.width,canvas.height); ctx.fillStyle='#fff'; ctx.font='14px monospace'; ctx.fillText('Game Over - R to restart', 10, canvasSize/2); } }, 120);

  function keyHandler(e){
    const k = e.key.toLowerCase();
    if (k === 'escape'){ cleanup(); }
    if (k === 'r'){ reset(); }
    if (k === 'w' && vy !== 1){ vx = 0; vy = -1; }
    if (k === 's' && vy !== -1){ vx = 0; vy = 1; }
    if (k === 'a' && vx !== 1){ vx = -1; vy = 0; }
    if (k === 'd' && vx !== -1){ vx = 1; vy = 0; }
  }

  document.addEventListener('keydown', keyHandler);

  function cleanup(){
    clearInterval(interval);
    document.removeEventListener('keydown', keyHandler);
    if (wrapper && wrapper.parentNode) wrapper.parentNode.removeChild(wrapper);
    respBody._snakeActive = false;
  }

  // initial draw
  draw();
  // return cleanup in case needed
  return cleanup;
}

/* end inline snake */

// initialize behavior after script loads
init();
