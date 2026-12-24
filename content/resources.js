// 자료실 데이터. 항목을 추가하려면 { cat, title, by, desc, url, tags } 한 줄을 넣으세요.
// cat: course(교재, 강의) | software(소프트웨어) | paper(논문) | community(학회, 저널)
const BASE = [
  // ---------- 교재·강의 ----------
  { cat: "course", title: "Modern Robotics: Mechanics, Planning, and Control", by: "Kevin Lynch, Frank Park (Northwestern / 서울대)", desc: "스크루 이론 기반 기구학·동역학·제어 교재. 무료 PDF와 강의 영상, Coursera 과정이 함께 제공됩니다.", url: "https://hades.mech.northwestern.edu/index.php/Modern_Robotics", tags: ["기구학", "동역학", "무료"] },
  { cat: "course", title: "Underactuated Robotics", by: "Russ Tedrake (MIT)", desc: "보행 로봇, 최적 제어, 궤적 최적화를 다루는 MIT 강의 온라인 교재. 실행 가능한 노트북 포함.", url: "https://underactuated.mit.edu/", tags: ["보행", "최적제어", "무료"] },
  { cat: "course", title: "Robotic Manipulation", by: "Russ Tedrake (MIT)", desc: "인지·계획·제어를 아우르는 조작(manipulation) 강의 온라인 교재.", url: "https://manipulation.mit.edu/", tags: ["매니퓰레이션", "인지", "무료"] },
  { cat: "course", title: "Probabilistic Robotics", by: "Thrun, Burgard, Fox", desc: "칼만 필터, 파티클 필터, SLAM 등 확률적 상태 추정의 고전 교재.", url: "http://www.probabilistic-robotics.org/", tags: ["SLAM", "상태추정"] },

  // ---------- 소프트웨어·시뮬레이터 ----------
  { cat: "software", title: "ROS 2 Documentation", by: "Open Robotics", desc: "로봇 소프트웨어 표준 미들웨어 ROS 2의 공식 문서와 튜토리얼.", url: "https://docs.ros.org/", tags: ["미들웨어", "오픈소스"] },
  { cat: "software", title: "MoveIt", by: "PickNik 외 커뮤니티", desc: "ROS 기반 매니퓰레이터 모션 플래닝 프레임워크. IK, 충돌 검사, 궤적 생성 제공.", url: "https://moveit.ai/", tags: ["모션플래닝", "매니퓰레이터"] },
  { cat: "software", title: "MuJoCo", by: "Google DeepMind", desc: "접촉 동역학에 강한 오픈소스 물리 엔진. 강화학습과 보행 연구에서 널리 사용됩니다.", url: "https://mujoco.org/", tags: ["시뮬레이터", "강화학습"] },
  { cat: "software", title: "Gazebo", by: "Open Robotics", desc: "ROS와 긴밀하게 연동되는 3D 로봇 시뮬레이터.", url: "https://gazebosim.org/", tags: ["시뮬레이터", "ROS"] },
  { cat: "software", title: "NVIDIA Isaac Sim", by: "NVIDIA", desc: "GPU 기반 사실적 렌더링과 물리 시뮬레이션, 합성 데이터 생성 플랫폼.", url: "https://developer.nvidia.com/isaac/sim", tags: ["시뮬레이터", "GPU"] },
  { cat: "software", title: "Isaac Lab", by: "NVIDIA", desc: "Isaac Sim 위에서 대규모 병렬 로봇 학습을 위한 오픈소스 프레임워크.", url: "https://github.com/isaac-sim/IsaacLab", tags: ["강화학습", "보행"] },
  { cat: "software", title: "PyBullet", by: "Erwin Coumans 외", desc: "파이썬에서 쉽게 쓸 수 있는 물리 시뮬레이터. 입문용 실습에 적합합니다.", url: "https://pybullet.org/", tags: ["시뮬레이터", "Python"] },
  { cat: "software", title: "Drake", by: "MIT / Toyota Research Institute", desc: "모델 기반 설계·최적화·시뮬레이션 도구 모음. 궤적 최적화에 강합니다.", url: "https://drake.mit.edu/", tags: ["최적화", "동역학"] },
  { cat: "software", title: "Pinocchio", by: "LAAS-CNRS / INRIA", desc: "RNEA, ABA 등 빠른 강체 동역학 알고리즘 C++/Python 라이브러리. 휴머노이드 제어에 널리 사용.", url: "https://github.com/stack-of-tasks/pinocchio", tags: ["동역학", "휴머노이드"] },
  { cat: "software", title: "Robotics Toolbox for Python", by: "Peter Corke", desc: "DH 파라미터, FK/IK, 자코비안을 쉽게 다루는 교육·연구용 파이썬 툴박스.", url: "https://github.com/petercorke/robotics-toolbox-python", tags: ["기구학", "Python"] },
  { cat: "software", title: "LeRobot", by: "Hugging Face", desc: "모방 학습 데이터셋, 사전학습 정책, 저가형 로봇팔 하드웨어 레시피를 제공하는 오픈소스 프로젝트.", url: "https://github.com/huggingface/lerobot", tags: ["모방학습", "데이터셋"] },

  // ---------- 논문 ----------
  { cat: "paper", title: "Biped Walking Pattern Generation by Using Preview Control of Zero-Moment Point", by: "Kajita et al., ICRA 2003", desc: "선형 역진자 모델(LIPM)과 ZMP 프리뷰 제어로 이족 보행 패턴을 생성하는 고전 논문.", url: "https://scholar.google.com/scholar?q=Biped+walking+pattern+generation+by+using+preview+control+of+zero-moment+point", tags: ["휴머노이드", "ZMP"] },
  { cat: "paper", title: "Learning Agile and Dynamic Motor Skills for Legged Robots", by: "Hwangbo et al., Science Robotics 2019", desc: "시뮬레이션에서 학습한 신경망 정책을 실제 사족 로봇에 적용한 Sim-to-Real 대표 연구.", url: "https://arxiv.org/abs/1901.08652", tags: ["강화학습", "보행"] },
  { cat: "paper", title: "Learning to Walk in Minutes Using Massively Parallel Deep RL", by: "Rudin et al., CoRL 2021", desc: "GPU 병렬 시뮬레이션으로 보행 정책을 수 분 만에 학습하는 방법.", url: "https://arxiv.org/abs/2109.11978", tags: ["강화학습", "GPU"] },
  { cat: "paper", title: "Diffusion Policy: Visuomotor Policy Learning via Action Diffusion", by: "Chi et al., RSS 2023", desc: "확산 모델로 로봇 행동을 생성하는 모방 학습 기법.", url: "https://arxiv.org/abs/2303.04137", tags: ["모방학습", "매니퓰레이션"] },
  { cat: "paper", title: "Learning Fine-Grained Bimanual Manipulation with Low-Cost Hardware (ALOHA/ACT)", by: "Zhao et al., RSS 2023", desc: "저가형 양팔 원격조종 시스템과 Action Chunking Transformer.", url: "https://arxiv.org/abs/2304.13705", tags: ["모방학습", "양팔"] },
  { cat: "paper", title: "RT-2: Vision-Language-Action Models", by: "Brohan et al., 2023", desc: "웹 규모의 비전–언어 지식을 로봇 행동 제어로 옮긴 VLA 모델.", url: "https://arxiv.org/abs/2307.15818", tags: ["VLA", "파운데이션모델"] },
  { cat: "paper", title: "Open X-Embodiment: Robotic Learning Datasets and RT-X Models", by: "Open X-Embodiment Collaboration, 2023", desc: "여러 기관의 다양한 로봇 데이터를 통합한 대규모 데이터셋과 범용 정책.", url: "https://arxiv.org/abs/2310.08864", tags: ["데이터셋", "범용로봇"] },

  // ---------- 학회·저널·커뮤니티 ----------
  { cat: "community", title: "arXiv cs.RO (Robotics)", by: "arXiv", desc: "로봇공학 분야 최신 프리프린트 논문 목록. 매일 업데이트됩니다.", url: "https://arxiv.org/list/cs.RO/recent", tags: ["논문", "최신"] },
  { cat: "community", title: "IEEE Robotics and Automation Society", by: "IEEE RAS", desc: "ICRA, IROS 등 주요 학회와 T-RO, RA-L 저널을 운영하는 대표 학회.", url: "https://www.ieee-ras.org/", tags: ["학회", "저널"] },
  { cat: "community", title: "Robotics: Science and Systems (RSS)", by: "RSS Foundation", desc: "단일 트랙으로 운영되는 로봇공학 최상위 학회.", url: "https://roboticsconference.org/", tags: ["학회"] },
  { cat: "community", title: "Science Robotics", by: "AAAS", desc: "Science 자매지로 출간되는 로봇공학 전문 저널.", url: "https://www.science.org/journal/scirobotics", tags: ["저널"] },
];

const paper = (title, by, desc, id, tags, topic = "로봇") => ({ cat: "paper", title, by, desc, url: `https://arxiv.org/abs/${id}`, tags, topic });
const MORE = [
  { cat: "course", title: "KOCW 공개강의", by: "한국교육학술정보원", desc: "국내 대학이 공개한 강의를 무료로 볼 수 있습니다. ‘로봇공학’, ‘ROS’로 검색해 보세요.", url: "http://www.kocw.net/", tags: ["국내", "한국어", "무료"] },
  { cat: "course", title: "K-MOOC", by: "국가평생교육진흥원", desc: "협동로봇, 인공지능 등 국내 대학의 온라인 강좌를 수강할 수 있습니다.", url: "https://www.kmooc.kr/", tags: ["국내", "한국어", "무료"] },
  { cat: "course", title: "Deep Reinforcement Learning (CS 285)", by: "Sergey Levine (UC 버클리)", desc: "로봇 학습에 널리 쓰이는 심층 강화학습을 다루는 대학원 강의. 강의 자료와 영상이 공개되어 있습니다.", url: "https://rail.eecs.berkeley.edu/deeprlcourse/", tags: ["강화학습", "해외", "무료"] },
  { cat: "course", title: "Reinforcement Learning: An Introduction", by: "Richard Sutton, Andrew Barto", desc: "강화학습의 대표 교재. 저자 홈페이지에서 전자책을 무료로 볼 수 있습니다.", url: "http://incompleteideas.net/book/the-book-2nd.html", tags: ["강화학습", "해외", "무료"] },
  paper("Segment Anything", "Kirillov 외, 2023", "처음 보는 물체도 사진에서 오려 내는 범용 분할 모델.", "2304.02643", ["인지"]),
  paper("FoundationPose", "Wen 외, 2023", "새로운 물체의 위치와 방향을 추정하고 추적하는 모델.", "2312.08344", ["인지", "자세추정"]),
  paper("Depth Anything", "Yang 외, 2024", "사진 한 장에서 거리를 짐작하는 모델.", "2401.10891", ["인지", "깊이"]),
  paper("OpenVLA", "Kim 외, 2024", "누구나 내려받아 쓸 수 있게 공개된 비전-언어-행동 모델.", "2406.09246", ["VLA", "오픈소스"]),
  paper("π0: A Vision-Language-Action Flow Model", "Black 외, 2024", "여러 로봇과 작업을 함께 배운 범용 제어 모델.", "2410.24164", ["VLA"]),
  paper("GR00T N1", "NVIDIA, 2025", "휴머노이드를 위한 공개 파운데이션 모델.", "2503.14734", ["VLA", "휴머노이드"]),
  paper("Domain Randomization for Transferring Deep Neural Networks", "Tobin 외, 2017", "가상 환경을 무작위로 바꿔 현실에서도 통하게 만든 연구.", "1703.06907", ["시뮬레이션", "전이"]),
  paper("Solving Rubik's Cube with a Robot Hand", "OpenAI, 2019", "시뮬레이션에서만 배운 로봇 손이 실제 큐브를 맞춘 연구.", "1910.07113", ["로봇손", "강화학습"]),
  paper("Learning Quadrupedal Locomotion over Challenging Terrain", "Lee 외, 2020", "눈, 진흙, 계단을 걷는 4족 로봇의 학습 방법.", "2010.11251", ["4족보행", "강화학습"]),
  paper("Learning Robust Perceptive Locomotion for Quadrupedal Robots in the Wild", "Miki 외, 2022", "눈으로 본 지형과 발의 감각을 함께 쓰는 야외 보행 연구.", "2201.08117", ["4족보행", "강화학습"]),
  paper("Simple Random Search Provides a Competitive Approach to RL", "Mania 외, 2018", "이 사이트의 4족 로봇 시뮬레이션에 쓴 학습 방법(ARS)의 원 논문.", "1803.07055", ["강화학습", "보행"]),
  paper("Attention Is All You Need", "Vaswani 외, 2017", "오늘날 생성형 AI의 뼈대인 트랜스포머를 제안한 논문.", "1706.03762", ["트랜스포머"], "생성형 AI"),
  paper("Language Models are Few-Shot Learners (GPT-3)", "Brown 외, 2020", "모델을 크게 키우면 몇 개의 예시만으로 새 일을 해낸다는 것을 보인 논문.", "2005.14165", ["언어모델"], "생성형 AI"),
  paper("Training Language Models to Follow Instructions (InstructGPT)", "Ouyang 외, 2022", "사람의 평가로 AI가 지시를 잘 따르게 만든 방법.", "2203.02155", ["언어모델", "강화학습"], "생성형 AI"),
  paper("Denoising Diffusion Probabilistic Models", "Ho 외, 2020", "이미지 생성과 로봇 행동 생성에 함께 쓰이는 확산 모델의 기초.", "2006.11239", ["확산모델"], "생성형 AI"),
  paper("Learning Transferable Visual Models (CLIP)", "Radford 외, 2021", "그림과 글을 한 공간에서 이해하게 만든 모델. 많은 VLA의 바탕입니다.", "2103.00020", ["비전언어"], "생성형 AI"),
  paper("Proximal Policy Optimization Algorithms", "Schulman 외, 2017", "로봇 보행 학습에 가장 널리 쓰이는 강화학습 방법.", "1707.06347", ["강화학습"]),
];
export const RESOURCES = [...BASE, ...MORE];
export const KINDS = {
  books: { title: "교재, 강의", lead: "로봇공학을 처음부터 차근차근 배울 수 있는 국내외 교재와 강의입니다. 대부분 무료로 볼 수 있습니다.", cats: ["course"] },
  software: { title: "소프트웨어, 시뮬레이터", lead: "로봇이 없어도 컴퓨터에서 로봇을 만들고 움직여 볼 수 있는 도구입니다.", cats: ["software"] },
  papers: { title: "핵심 논문", lead: "오늘의 로봇과 생성형 AI를 만든 논문입니다. 새 논문이 나오는 학회와 저널도 함께 모았습니다.", cats: ["paper", "community"] },
};
