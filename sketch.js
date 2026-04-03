// 全局变量
let anchors = [];
let lines = [];
let player;
let keyState = {w:false,a:false,s:false,d:false,ArrowUp:false,ArrowDown:false,ArrowLeft:false,ArrowRight:false};

function keyPressed(){
	if(key==='w' || key==='W') keyState.w = true;
	if(key==='a' || key==='A') keyState.a = true;
	if(key==='s' || key==='S') keyState.s = true;
	if(key==='d' || key==='D') keyState.d = true;
	if(keyCode===UP_ARROW) keyState.ArrowUp = true;
	if(keyCode===DOWN_ARROW) keyState.ArrowDown = true;
	if(keyCode===LEFT_ARROW) keyState.ArrowLeft = true;
	if(keyCode===RIGHT_ARROW) keyState.ArrowRight = true;
}

function keyReleased(){
	if(key==='w' || key==='W') keyState.w = false;
	if(key==='a' || key==='A') keyState.a = false;
	if(key==='s' || key==='S') keyState.s = false;
	if(key==='d' || key==='D') keyState.d = false;
	if(keyCode===UP_ARROW) keyState.ArrowUp = false;
	if(keyCode===DOWN_ARROW) keyState.ArrowDown = false;
	if(keyCode===LEFT_ARROW) keyState.ArrowLeft = false;
	if(keyCode===RIGHT_ARROW) keyState.ArrowRight = false;
}

function pointToLineDistance(px, py, x1, y1, x2, y2) {
	let A = px - x1;
	let B = py - y1;
	let C = x2 - x1;
	let D = y2 - y1;
	let dot = A * C + B * D;
	let lenSq = C * C + D * D;
	if (lenSq === 0) return dist(px, py, x1, y1); // 线段长度为0
	let param = dot / lenSq;
	let xx, yy;
	if (param < 0) {
		xx = x1;
		yy = y1;
	} else if (param > 1) {
		xx = x2;
		yy = y2;
	} else {
		xx = x1 + param * C;
		yy = y1 + param * D;
	}
	let dx = px - xx;
	let dy = py - yy;
	return sqrt(dx * dx + dy * dy);
}

function setup() 
{
	createCanvas(800, 600);
	
	// 初始化玩家
	player = {x: 400, y: 300, radius: 15};
	
	// 初始化锚点数组
	// 校门锚点
	// 左侧竖线：4个，不均匀分布
	anchors.push([200, 150], [200, 200], [200, 350], [200, 450]);
	// 右侧竖线：4个，不均匀分布
	anchors.push([600, 150], [600, 250], [600, 400], [600, 450]);
	// 横线：3个，不均匀分布
	anchors.push([200, 150], [350, 150], [550, 150]);
	
	// 石墩锚点：每个3个，不均匀分布
	// 左侧石墩
	anchors.push([70, 510], [60, 540], [80, 570]);
	// 中间石墩
	anchors.push([370, 530], [360, 560], [380, 590]);
	// 右侧石墩
	anchors.push([720, 490], [710, 520], [730, 550]);
	
	// 地面锚点：20个，主要分布在画布下半部分，不均匀分布
	anchors.push([100, 320], [250, 350], [400, 380], [550, 410], [700, 440]);
	anchors.push([50, 470], [200, 500], [350, 530], [500, 560], [650, 590]);
	anchors.push([150, 340], [300, 370], [450, 400], [600, 430], [750, 460]);
	anchors.push([80, 490], [230, 520], [380, 550], [530, 580], [680, 600]);
	
	// 增加锚点数量至原来的两倍（轻微偏移）
	let baseAnchors = anchors.slice();
	for (let i = 0; i < baseAnchors.length; i++) {
		let ax = baseAnchors[i][0] + random(-20, 20);
		let ay = baseAnchors[i][1] + random(-20, 20);
		anchors.push([ax, ay]);
	}
	
	// 初始化红线系统：150条线，每条连接两个随机锚点
	for(let i = 0; i < 150; i++) {
		let startIdx = floor(random(anchors.length));
		let endIdx = floor(random(anchors.length));
		while(endIdx === startIdx) endIdx = floor(random(anchors.length));
		let midX = (anchors[startIdx][0] + anchors[endIdx][0]) / 2;
		let midY = (anchors[startIdx][1] + anchors[endIdx][1]) / 2;
		lines.push({
			start: anchors[startIdx], 
			end: anchors[endIdx], 
			seed: random(1000),
			mid: [midX, midY],
			originalMid: [midX, midY],
			isAttached: false
		});
	}
}

function draw()
{
	background(255); // 白色背景
	
	// 玩家移动控制（多键支持）
	let vy = 0;
	let vx = 0;
	if (keyState.w || keyState.ArrowUp) vy -= 3;
	if (keyState.s || keyState.ArrowDown) vy += 3;
	if (keyState.a || keyState.ArrowLeft) vx -= 3;
	if (keyState.d || keyState.ArrowRight) vx += 3;
	player.x += vx;
	player.y += vy;
	
	// 限制玩家在画布内
	player.x = constrain(player.x, player.radius, width - player.radius);
	player.y = constrain(player.y, player.radius, height - player.radius);
	
	strokeWeight(2);
	
	// 校门：3根线，完全垂直或水平（黑色加粗）
	stroke(0);
	strokeWeight(4);
	line(200, 150, 200, 450); // 左侧竖线
	line(600, 150, 600, 450); // 右侧竖线
	line(200, 150, 600, 150); // 上方横线
	
	// 地面：5~8条水平线，黑色加粗
	stroke(0);
	strokeWeight(3);
	line(0, 600, 800, 600);
	line(0, 550, 800, 550);
	line(0, 480, 800, 480);
	line(0, 400, 800, 400);
	line(0, 330, 800, 330);
	line(0, 270, 800, 270);
	line(0, 220, 800, 220);
	line(0, 180, 800, 180);
	
	// 石墩：3个线框矩形，黑色加粗
	noFill();
	stroke(0);
	strokeWeight(3);
	rect(50, 500, 40, 80);   // 左侧石墩
	rect(350, 520, 40, 80);  // 中间石墩
	rect(700, 480, 40, 80);  // 右侧石墩
	
	// 绘制红线系统：细线
	strokeWeight(0.8);
	let t = frameCount * 0.02; // 增强动态可见性
	lines.forEach(l => {
		let jitterX = (noise(t + l.seed) - 0.5) * 8; // 加大抖动幅度
		let jitterY = (noise(t + l.seed + 1000) - 0.5) * 8;
		let endX = l.end[0] + jitterX;
		let endY = l.end[1] + jitterY;
		let startX = l.start[0] + (noise(t + l.seed + 2000) - 0.5) * 2;
		let startY = l.start[1] + (noise(t + l.seed + 3000) - 0.5) * 2;
		// 计算玩家到线段的最短距离
		let dist = pointToLineDistance(player.x, player.y, startX, startY, endX, endY);
		// 双阈值：<20 开始粘附，>160 解除粘附，避免抖动
		if (dist < 20) {
			l.isAttached = true;
		} else if (dist > 160) {
			l.isAttached = false;
		}
		l.attachable = dist < 20;
		// 更新mid位置（lerp，保持延迟感）
		if (l.isAttached) {
			l.mid[0] = lerp(l.mid[0], player.x, 0.1);
			l.mid[1] = lerp(l.mid[1], player.y, 0.1);
			// 附加轻微抖动，增强粘性动态
			l.mid[0] += (noise(t + l.seed * 10) - 0.5) * 1.5;
			l.mid[1] += (noise(t + l.seed * 10 + 500) - 0.5) * 1.5;
		} else {
			l.mid[0] = lerp(l.mid[0], l.originalMid[0], 0.05);
			l.mid[1] = lerp(l.mid[1], l.originalMid[1], 0.05);
		}
		// 根据可粘附状态设置颜色
		if (l.attachable) {
			stroke(255, 100, 100, 150);
		} else {
			stroke(255, 0, 0, 100);
		}
		// 绘制折线：start -> mid -> end
		// 轻微弯曲效果：mid 对法线方向偏移一点
		let dx = endX - startX;
		let dy = endY - startY;
		let len = sqrt(dx*dx + dy*dy);
		if (len > 0) {
			let nx = -dy / len;
			let ny = dx / len;
			let bend = sin(t*3 + l.seed*5) * 3; // 弹性弯曲幅度
			let midX = l.mid[0] + nx * bend;
			let midY = l.mid[1] + ny * bend;
			line(startX, startY, midX, midY);
			line(midX, midY, endX, endY);
		} else {
			line(startX, startY, l.mid[0], l.mid[1]);
			line(l.mid[0], l.mid[1], endX, endY);
		}
	});
	
	// 绘制玩家
	fill(0);
	noStroke();
	circle(player.x, player.y, player.radius * 2);
	
	// 可视化锚点：小红点
	stroke(255, 0, 0);
	strokeWeight(5);
	anchors.forEach(([x, y]) => point(x, y));
	// 玩家小球黑色
	fill(0);
	noStroke();
	circle(player.x, player.y, player.radius * 2);
}
