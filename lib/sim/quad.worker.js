// 학습은 화면이 멈추지 않도록 별도 스레드(웹 워커)에서 진행합니다.
import { Trainer } from "./quad.js";
let trainer = null, running = false, timer = 0;
const loop = () => {
  if (!running) return;
  const r = trainer.iterate();
  postMessage({ ...r, W: [...trainer.W] });
  timer = setTimeout(loop, 220); // 변화를 눈으로 따라갈 수 있게 잠깐 쉽니다.
};
onmessage = ({ data }) => {
  clearTimeout(timer);
  if (data.type === "start") {
    if (!trainer || data.fresh) { trainer = new Trainer(data.seed); postMessage({ iter: 0, episodes: 0, score: 0, distance: 0, W: [...trainer.W] }); }
    running = true;
    loop();
  } else running = false;
};
