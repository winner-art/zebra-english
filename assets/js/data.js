/* ============================================================
 * 斑马英语 · 课程内容数据
 * 12 个级别 / 36 个单元 / 216 个单词
 * ============================================================ */

const COURSE_DATA = [
  {
    id: 1,
    name: 'Level 1',
    subtitle: '启蒙级',
    emoji: '🌱',
    color: '#FFB020',
    desc: '零基础起步，认识身边的世界',
    units: [
      {
        id: '1-1', name: 'Animals', zh: '可爱动物', emoji: '🐾', theme: '#FF8A65',
        words: [
          { word: 'cat', emoji: '🐱', phonetic: '/kæt/', zh: '猫' },
          { word: 'dog', emoji: '🐶', phonetic: '/dɒɡ/', zh: '狗' },
          { word: 'bird', emoji: '🐦', phonetic: '/bɜːd/', zh: '鸟' },
          { word: 'fish', emoji: '🐟', phonetic: '/fɪʃ/', zh: '鱼' },
          { word: 'rabbit', emoji: '🐰', phonetic: '/ˈræbɪt/', zh: '兔子' },
          { word: 'panda', emoji: '🐼', phonetic: '/ˈpændə/', zh: '熊猫' }
        ]
      },
      {
        id: '1-2', name: 'Fruits', zh: '美味水果', emoji: '🍓', theme: '#FF6B81',
        words: [
          { word: 'apple', emoji: '🍎', phonetic: '/ˈæpl/', zh: '苹果' },
          { word: 'banana', emoji: '🍌', phonetic: '/bəˈnɑːnə/', zh: '香蕉' },
          { word: 'orange', emoji: '🍊', phonetic: '/ˈɒrɪndʒ/', zh: '橙子' },
          { word: 'grape', emoji: '🍇', phonetic: '/ɡreɪp/', zh: '葡萄' },
          { word: 'pear', emoji: '🍐', phonetic: '/peə(r)/', zh: '梨' },
          { word: 'strawberry', emoji: '🍓', phonetic: '/ˈstrɔːbəri/', zh: '草莓' }
        ]
      },
      {
        id: '1-3', name: 'Colors', zh: '缤纷颜色', emoji: '🎨', theme: '#A29BFE',
        words: [
          { word: 'red', emoji: '🔴', phonetic: '/red/', zh: '红色' },
          { word: 'blue', emoji: '🔵', phonetic: '/bluː/', zh: '蓝色' },
          { word: 'yellow', emoji: '🟡', phonetic: '/ˈjeləʊ/', zh: '黄色' },
          { word: 'green', emoji: '🟢', phonetic: '/ɡriːn/', zh: '绿色' },
          { word: 'purple', emoji: '🟣', phonetic: '/ˈpɜːpl/', zh: '紫色' },
          { word: 'pink', emoji: '🌸', phonetic: '/pɪŋk/', zh: '粉色' }
        ]
      }
    ]
  },
  {
    id: 2,
    name: 'Level 2',
    subtitle: '基础级',
    emoji: '🌿',
    color: '#4ECDC4',
    desc: '爱上表达，说出更多单词',
    units: [
      {
        id: '2-1', name: 'Family', zh: '我的家人', emoji: '👨‍👩‍👧', theme: '#FF9F43',
        words: [
          { word: 'mom', emoji: '👩', phonetic: '/mɒm/', zh: '妈妈' },
          { word: 'dad', emoji: '👨', phonetic: '/dæd/', zh: '爸爸' },
          { word: 'baby', emoji: '👶', phonetic: '/ˈbeɪbi/', zh: '宝宝' },
          { word: 'sister', emoji: '👧', phonetic: '/ˈsɪstə(r)/', zh: '姐妹' },
          { word: 'brother', emoji: '👦', phonetic: '/ˈbrʌðə(r)/', zh: '兄弟' },
          { word: 'grandma', emoji: '👵', phonetic: '/ˈɡrænmɑː/', zh: '奶奶' }
        ]
      },
      {
        id: '2-2', name: 'Food', zh: '好吃食物', emoji: '🍞', theme: '#FFA502',
        words: [
          { word: 'bread', emoji: '🍞', phonetic: '/bred/', zh: '面包' },
          { word: 'milk', emoji: '🥛', phonetic: '/mɪlk/', zh: '牛奶' },
          { word: 'egg', emoji: '🥚', phonetic: '/eɡ/', zh: '鸡蛋' },
          { word: 'rice', emoji: '🍚', phonetic: '/raɪs/', zh: '米饭' },
          { word: 'cake', emoji: '🍰', phonetic: '/keɪk/', zh: '蛋糕' },
          { word: 'water', emoji: '💧', phonetic: '/ˈwɔːtə(r)/', zh: '水' }
        ]
      },
      {
        id: '2-3', name: 'Toys', zh: '玩具总动员', emoji: '🧸', theme: '#26DE81',
        words: [
          { word: 'ball', emoji: '⚽', phonetic: '/bɔːl/', zh: '球' },
          { word: 'doll', emoji: '🎀', phonetic: '/dɒl/', zh: '娃娃' },
          { word: 'car', emoji: '🚗', phonetic: '/kɑː(r)/', zh: '汽车' },
          { word: 'kite', emoji: '🪁', phonetic: '/kaɪt/', zh: '风筝' },
          { word: 'bear', emoji: '🧸', phonetic: '/beə(r)/', zh: '小熊' },
          { word: 'blocks', emoji: '🧱', phonetic: '/blɒks/', zh: '积木' }
        ]
      }
    ]
  },
  {
    id: 3,
    name: 'Level 3',
    subtitle: '进阶级',
    emoji: '🌳',
    color: '#7BED9F',
    desc: '探索世界，表达更自如',
    units: [
      {
        id: '3-1', name: 'Body', zh: '认识身体', emoji: '🙂', theme: '#FD79A8',
        words: [
          { word: 'head', emoji: '👤', phonetic: '/hed/', zh: '头' },
          { word: 'eye', emoji: '👁️', phonetic: '/aɪ/', zh: '眼睛' },
          { word: 'ear', emoji: '👂', phonetic: '/ɪə(r)/', zh: '耳朵' },
          { word: 'nose', emoji: '👃', phonetic: '/nəʊz/', zh: '鼻子' },
          { word: 'mouth', emoji: '👄', phonetic: '/maʊθ/', zh: '嘴巴' },
          { word: 'hand', emoji: '✋', phonetic: '/hænd/', zh: '手' }
        ]
      },
      {
        id: '3-2', name: 'Nature', zh: '大自然', emoji: '🌈', theme: '#00B894',
        words: [
          { word: 'sun', emoji: '☀️', phonetic: '/sʌn/', zh: '太阳' },
          { word: 'moon', emoji: '🌙', phonetic: '/muːn/', zh: '月亮' },
          { word: 'star', emoji: '⭐', phonetic: '/stɑː(r)/', zh: '星星' },
          { word: 'tree', emoji: '🌳', phonetic: '/triː/', zh: '树' },
          { word: 'flower', emoji: '💐', phonetic: '/ˈflaʊə(r)/', zh: '花' },
          { word: 'rain', emoji: '🌧️', phonetic: '/reɪn/', zh: '雨' }
        ]
      },
      {
        id: '3-3', name: 'School', zh: '校园生活', emoji: '🎒', theme: '#0984E3',
        words: [
          { word: 'book', emoji: '📖', phonetic: '/bʊk/', zh: '书' },
          { word: 'pencil', emoji: '✏️', phonetic: '/ˈpensl/', zh: '铅笔' },
          { word: 'bag', emoji: '🎒', phonetic: '/bæɡ/', zh: '书包' },
          { word: 'chair', emoji: '🪑', phonetic: '/tʃeə(r)/', zh: '椅子' },
          { word: 'ruler', emoji: '📏', phonetic: '/ˈruːlə(r)/', zh: '尺子' },
          { word: 'eraser', emoji: '🧽', phonetic: '/ɪˈreɪzə(r)/', zh: '橡皮' }
        ]
      }
    ]
  },
  {
    id: 4,
    name: 'Level 4',
    subtitle: '挑战级',
    emoji: '🚀',
    color: '#FDA7DF',
    desc: '大胆开口，挑战更多表达',
    units: [
      {
        id: '4-1', name: 'Weather', zh: '天气变化', emoji: '⛅', theme: '#74B9FF',
        words: [
          { word: 'sunny', emoji: '🌞', phonetic: '/ˈsʌni/', zh: '晴朗的' },
          { word: 'rainy', emoji: '🌂', phonetic: '/ˈreɪni/', zh: '下雨的' },
          { word: 'cloudy', emoji: '☁️', phonetic: '/ˈklaʊdi/', zh: '多云的' },
          { word: 'windy', emoji: '💨', phonetic: '/ˈwɪndi/', zh: '有风的' },
          { word: 'snowy', emoji: '❄️', phonetic: '/ˈsnəʊi/', zh: '下雪的' },
          { word: 'hot', emoji: '🔥', phonetic: '/hɒt/', zh: '热的' }
        ]
      },
      {
        id: '4-2', name: 'Wild Animals', zh: '野生动物', emoji: '🦁', theme: '#E17055',
        words: [
          { word: 'lion', emoji: '🦁', phonetic: '/ˈlaɪən/', zh: '狮子' },
          { word: 'tiger', emoji: '🐯', phonetic: '/ˈtaɪɡə(r)/', zh: '老虎' },
          { word: 'elephant', emoji: '🐘', phonetic: '/ˈelɪfənt/', zh: '大象' },
          { word: 'monkey', emoji: '🐵', phonetic: '/ˈmʌŋki/', zh: '猴子' },
          { word: 'giraffe', emoji: '🦒', phonetic: '/dʒəˈrɑːf/', zh: '长颈鹿' },
          { word: 'zebra', emoji: '🦓', phonetic: '/ˈzebrə/', zh: '斑马' }
        ]
      },
      {
        id: '4-3', name: 'Vehicles', zh: '交通工具', emoji: '🚂', theme: '#6C5CE7',
        words: [
          { word: 'bus', emoji: '🚌', phonetic: '/bʌs/', zh: '公交车' },
          { word: 'train', emoji: '🚂', phonetic: '/treɪn/', zh: '火车' },
          { word: 'plane', emoji: '✈️', phonetic: '/pleɪn/', zh: '飞机' },
          { word: 'bike', emoji: '🚲', phonetic: '/baɪk/', zh: '自行车' },
          { word: 'ship', emoji: '🚢', phonetic: '/ʃɪp/', zh: '轮船' },
          { word: 'taxi', emoji: '🚕', phonetic: '/ˈtæksi/', zh: '出租车' }
        ]
      }
    ]
  },
  {
    id: 5,
    name: 'Level 5',
    subtitle: '数字形状',
    emoji: '🔢',
    color: '#FF7675',
    desc: '认识数字、形状和衣物',
    units: [
      {
        id: '5-1', name: 'Numbers', zh: '数字宝宝', emoji: '1️⃣', theme: '#FF9F43',
        words: [
          { word: 'one', emoji: '1️⃣', phonetic: '/wʌn/', zh: '一' },
          { word: 'two', emoji: '2️⃣', phonetic: '/tuː/', zh: '二' },
          { word: 'three', emoji: '3️⃣', phonetic: '/θriː/', zh: '三' },
          { word: 'four', emoji: '4️⃣', phonetic: '/fɔː(r)/', zh: '四' },
          { word: 'five', emoji: '5️⃣', phonetic: '/faɪv/', zh: '五' },
          { word: 'six', emoji: '6️⃣', phonetic: '/sɪks/', zh: '六' }
        ]
      },
      {
        id: '5-2', name: 'Shapes', zh: '图形王国', emoji: '🔺', theme: '#A29BFE',
        words: [
          { word: 'circle', emoji: '⭕', phonetic: '/ˈsɜːkl/', zh: '圆形' },
          { word: 'square', emoji: '🟦', phonetic: '/skweə(r)/', zh: '正方形' },
          { word: 'triangle', emoji: '🔺', phonetic: '/ˈtraiæŋgl/', zh: '三角形' },
          { word: 'rectangle', emoji: '🟩', phonetic: '/ˌrektˈæŋgl/', zh: '长方形' },
          { word: 'heart', emoji: '❤️', phonetic: '/hɑːt/', zh: '爱心' },
          { word: 'hexagon', emoji: '⬡', phonetic: '/ˈheksəgən/', zh: '六边形' }
        ]
      },
      {
        id: '5-3', name: 'Clothes', zh: '穿衣服', emoji: '👕', theme: '#00B894',
        words: [
          { word: 'hat', emoji: '🎩', phonetic: '/hæt/', zh: '帽子' },
          { word: 'shirt', emoji: '👕', phonetic: '/ʃɜːt/', zh: '上衣' },
          { word: 'dress', emoji: '👗', phonetic: '/dres/', zh: '裙子' },
          { word: 'shoes', emoji: '👟', phonetic: '/ʃuːz/', zh: '鞋子' },
          { word: 'socks', emoji: '🧦', phonetic: '/sɒks/', zh: '袜子' },
          { word: 'pants', emoji: '👖', phonetic: '/pænts/', zh: '裤子' }
        ]
      }
    ]
  },
  {
    id: 6,
    name: 'Level 6',
    subtitle: '蔬菜饮品',
    emoji: '🥦',
    color: '#00B894',
    desc: '认识蔬菜、饮品和家具',
    units: [
      {
        id: '6-1', name: 'Vegetables', zh: '蔬菜园', emoji: '🥕', theme: '#FF7675',
        words: [
          { word: 'tomato', emoji: '🍅', phonetic: '/təˈmɑːtəʊ/', zh: '西红柿' },
          { word: 'carrot', emoji: '🥕', phonetic: '/ˈkærət/', zh: '胡萝卜' },
          { word: 'corn', emoji: '🌽', phonetic: '/kɔːn/', zh: '玉米' },
          { word: 'potato', emoji: '🥔', phonetic: '/pəˈteɪtəʊ/', zh: '土豆' },
          { word: 'broccoli', emoji: '🥦', phonetic: '/ˈbrɒkəli/', zh: '西兰花' },
          { word: 'mushroom', emoji: '🍄', phonetic: '/ˈmʌʃrʊm/', zh: '蘑菇' }
        ]
      },
      {
        id: '6-2', name: 'Drinks', zh: '好喝的', emoji: '🧃', theme: '#0984E3',
        words: [
          { word: 'juice', emoji: '🧃', phonetic: '/dʒuːs/', zh: '果汁' },
          { word: 'tea', emoji: '🍵', phonetic: '/tiː/', zh: '茶' },
          { word: 'coffee', emoji: '☕', phonetic: '/ˈkɒfi/', zh: '咖啡' },
          { word: 'soup', emoji: '🍲', phonetic: '/suːp/', zh: '汤' },
          { word: 'candy', emoji: '🍬', phonetic: '/ˈkændi/', zh: '糖果' },
          { word: 'ice cream', emoji: '🍦', phonetic: '/aɪs kriːm/', zh: '冰淇淋' }
        ]
      },
      {
        id: '6-3', name: 'Home', zh: '我的家', emoji: '🏠', theme: '#FD79A8',
        words: [
          { word: 'bed', emoji: '🛏️', phonetic: '/bed/', zh: '床' },
          { word: 'sofa', emoji: '🛋️', phonetic: '/ˈsəʊfə/', zh: '沙发' },
          { word: 'lamp', emoji: '💡', phonetic: '/læmp/', zh: '台灯' },
          { word: 'door', emoji: '🚪', phonetic: '/dɔː(r)/', zh: '门' },
          { word: 'window', emoji: '🪟', phonetic: '/ˈwɪndəʊ/', zh: '窗户' },
          { word: 'clock', emoji: '🕐', phonetic: '/klɒk/', zh: '时钟' }
        ]
      }
    ]
  },
  {
    id: 7,
    name: 'Level 7',
    subtitle: '动作情绪',
    emoji: '🏃',
    color: '#0984E3',
    desc: '做动作、说情绪、认昆虫',
    units: [
      {
        id: '7-1', name: 'Actions', zh: '动起来', emoji: '🤸', theme: '#6C5CE7',
        words: [
          { word: 'run', emoji: '🏃', phonetic: '/rʌn/', zh: '跑' },
          { word: 'jump', emoji: '🤸', phonetic: '/dʒʌmp/', zh: '跳' },
          { word: 'swim', emoji: '🏊', phonetic: '/swɪm/', zh: '游泳' },
          { word: 'dance', emoji: '💃', phonetic: '/dɑːns/', zh: '跳舞' },
          { word: 'sing', emoji: '🎤', phonetic: '/sɪŋ/', zh: '唱歌' },
          { word: 'sleep', emoji: '😴', phonetic: '/sliːp/', zh: '睡觉' }
        ]
      },
      {
        id: '7-2', name: 'Feelings', zh: '心情好坏', emoji: '😊', theme: '#FFC800',
        words: [
          { word: 'happy', emoji: '😄', phonetic: '/ˈhæpi/', zh: '开心' },
          { word: 'sad', emoji: '😢', phonetic: '/sæd/', zh: '难过' },
          { word: 'angry', emoji: '😠', phonetic: '/ˈæŋgri/', zh: '生气' },
          { word: 'scared', emoji: '😨', phonetic: '/skeəd/', zh: '害怕' },
          { word: 'tired', emoji: '😪', phonetic: '/ˈtaɪəd/', zh: '困了' },
          { word: 'love', emoji: '🥰', phonetic: '/lʌv/', zh: '爱' }
        ]
      },
      {
        id: '7-3', name: 'Insects', zh: '小昆虫', emoji: '🐝', theme: '#26DE81',
        words: [
          { word: 'bee', emoji: '🐝', phonetic: '/biː/', zh: '蜜蜂' },
          { word: 'ant', emoji: '🐜', phonetic: '/ænt/', zh: '蚂蚁' },
          { word: 'butterfly', emoji: '🦋', phonetic: '/ˈbʌtəflaɪ/', zh: '蝴蝶' },
          { word: 'snail', emoji: '🐌', phonetic: '/sneɪl/', zh: '蜗牛' },
          { word: 'ladybug', emoji: '🐞', phonetic: '/ˈleɪdiːbʌg/', zh: '瓢虫' },
          { word: 'spider', emoji: '🕷️', phonetic: '/ˈspaɪdə(r)/', zh: '蜘蛛' }
        ]
      }
    ]
  },
  {
    id: 8,
    name: 'Level 8',
    subtitle: '户外探索',
    emoji: '🚀',
    color: '#A29BFE',
    desc: '认识天气、海洋和宇宙',
    units: [
      {
        id: '8-1', name: 'Ocean', zh: '大海里', emoji: '🐠', theme: '#0984E3',
        words: [
          { word: 'shark', emoji: '🦈', phonetic: '/ʃɑːk/', zh: '鲨鱼' },
          { word: 'whale', emoji: '🐳', phonetic: '/weɪl/', zh: '鲸鱼' },
          { word: 'dolphin', emoji: '🐬', phonetic: '/ˈdɒlfɪn/', zh: '海豚' },
          { word: 'turtle', emoji: '🐢', phonetic: '/ˈtɜːtl/', zh: '海龟' },
          { word: 'octopus', emoji: '🐙', phonetic: '/ˈɒktəpəs/', zh: '章鱼' },
          { word: 'crab', emoji: '🦀', phonetic: '/kræb/', zh: '螃蟹' }
        ]
      },
      {
        id: '8-2', name: 'Space', zh: '外太空', emoji: '🪐', theme: '#6C5CE7',
        words: [
          { word: 'rocket', emoji: '🚀', phonetic: '/ˈrɒkɪt/', zh: '火箭' },
          { word: 'planet', emoji: '🪐', phonetic: '/ˈplænɪt/', zh: '星球' },
          { word: 'astronaut', emoji: '👨‍🚀', phonetic: '/ˈæstrənɔːt/', zh: '宇航员' },
          { word: 'comet', emoji: '☄️', phonetic: '/ˈkɒmɪt/', zh: '彗星' },
          { word: 'ufo', emoji: '🛸', phonetic: '/ˌjuː ef ˈəʊ/', zh: '飞碟' },
          { word: 'earth', emoji: '🌍', phonetic: '/ɜːθ/', zh: '地球' }
        ]
      },
      {
        id: '8-3', name: 'Vehicles2', zh: '大大的车', emoji: '🚜', theme: '#E17055',
        words: [
          { word: 'tractor', emoji: '🚜', phonetic: '/ˈtræktə(r)/', zh: '拖拉机' },
          { word: 'ambulance', emoji: '🚑', phonetic: '/ˈæmbjələns/', zh: '救护车' },
          { word: 'fire truck', emoji: '🚒', phonetic: '/ˈfaɪə trʌk/', zh: '消防车' },
          { word: 'helicopter', emoji: '🚁', phonetic: '/ˈhelɪkɒptə(r)/', zh: '直升机' },
          { word: 'submarine', emoji: '🛥️', zh: '潜水艇', phonetic: '/ˈsʌbməriːn/' },
          { word: 'scooter', emoji: '🛴', phonetic: '/ˈskuːtə(r)/', zh: '滑板车' }
        ]
      }
    ]
  },
  {
    id: 9,
    name: 'Level 9',
    subtitle: '生活拓展',
    emoji: '🏡',
    color: '#FF9F43',
    desc: '认识农场、厨房和日常用品',
    units: [
      {
        id: '9-1', name: 'Farm', zh: '农场里', emoji: '🐴', theme: '#FF9F43',
        words: [
          { word: 'cow', emoji: '🐮', phonetic: '/kaʊ/', zh: '奶牛' },
          { word: 'pig', emoji: '🐷', phonetic: '/pɪɡ/', zh: '小猪' },
          { word: 'horse', emoji: '🐴', phonetic: '/hɔːs/', zh: '马' },
          { word: 'sheep', emoji: '🐑', phonetic: '/ʃiːp/', zh: '绵羊' },
          { word: 'duck', emoji: '🦆', phonetic: '/dʌk/', zh: '鸭子' },
          { word: 'chicken', emoji: '🐔', phonetic: '/ˈtʃɪkɪn/', zh: '小鸡' }
        ]
      },
      {
        id: '9-2', name: 'Kitchen', zh: '厨房里', emoji: '🍳', theme: '#E17055',
        words: [
          { word: 'plate', emoji: '🍽️', phonetic: '/pleɪt/', zh: '盘子' },
          { word: 'bowl', emoji: '🥣', phonetic: '/bəʊl/', zh: '碗' },
          { word: 'spoon', emoji: '🥄', phonetic: '/spuːn/', zh: '勺子' },
          { word: 'fork', emoji: '🍴', phonetic: '/fɔːk/', zh: '叉子' },
          { word: 'cup', emoji: '🥤', phonetic: '/kʌp/', zh: '杯子' },
          { word: 'fridge', emoji: '🧊', phonetic: '/frɪdʒ/', zh: '冰箱' }
        ]
      },
      {
        id: '9-3', name: 'Bathroom', zh: '洗漱时间', emoji: '🛁', theme: '#74B9FF',
        words: [
          { word: 'soap', emoji: '🧼', phonetic: '/səʊp/', zh: '肥皂' },
          { word: 'towel', emoji: '🧻', phonetic: '/ˈtaʊəl/', zh: '毛巾' },
          { word: 'toothbrush', emoji: '🪥', phonetic: '/ˈtuːθbrʌʃ/', zh: '牙刷' },
          { word: 'mirror', emoji: '🪞', phonetic: '/ˈmɪrə(r)/', zh: '镜子' },
          { word: 'bath', emoji: '🛁', phonetic: '/bɑːθ/', zh: '洗澡' },
          { word: 'comb', emoji: '💈', phonetic: '/kəʊm/', zh: '梳子' }
        ]
      }
    ]
  },
  {
    id: 10,
    name: 'Level 10',
    subtitle: '运动音乐',
    emoji: '⚽',
    color: '#26DE81',
    desc: '动动身体，感受音乐和运动',
    units: [
      {
        id: '10-1', name: 'Sports', zh: '做运动', emoji: '🏅', theme: '#00B894',
        words: [
          { word: 'basketball', emoji: '🏀', phonetic: '/ˈbɑːskɪtbɔːl/', zh: '篮球' },
          { word: 'football', emoji: '🏈', phonetic: '/ˈfʊtbɔːl/', zh: '橄榄球' },
          { word: 'tennis', emoji: '🎾', phonetic: '/ˈtenɪs/', zh: '网球' },
          { word: 'badminton', emoji: '🏸', phonetic: '/ˈbædmɪntən/', zh: '羽毛球' },
          { word: 'skate', emoji: '⛸️', phonetic: '/skeɪt/', zh: '滑冰' },
          { word: 'swing', emoji: '🛝', phonetic: '/swɪŋ/', zh: '秋千' }
        ]
      },
      {
        id: '10-2', name: 'Music', zh: '音乐会', emoji: '🎵', theme: '#A29BFE',
        words: [
          { word: 'piano', emoji: '🎹', phonetic: '/piˈænəʊ/', zh: '钢琴' },
          { word: 'guitar', emoji: '🎸', phonetic: '/ɡɪˈtɑː(r)/', zh: '吉他' },
          { word: 'violin', emoji: '🎻', phonetic: '/ˌvaɪəˈlɪn/', zh: '小提琴' },
          { word: 'drum', emoji: '🥁', phonetic: '/drʌm/', zh: '鼓' },
          { word: 'trumpet', emoji: '🎺', phonetic: '/ˈtrʌmpɪt/', zh: '小号' },
          { word: 'flute', emoji: '🪈', phonetic: '/fluːt/', zh: '长笛' }
        ]
      },
      {
        id: '10-3', name: 'Jobs', zh: '各行各业', emoji: '👮', theme: '#FD79A8',
        words: [
          { word: 'doctor', emoji: '👨‍⚕️', phonetic: '/ˈdɒktə(r)/', zh: '医生' },
          { word: 'nurse', emoji: '👩‍⚕️', phonetic: '/nɜːs/', zh: '护士' },
          { word: 'teacher', emoji: '👩‍🏫', phonetic: '/ˈtiːtʃə(r)/', zh: '老师' },
          { word: 'police', emoji: '👮', phonetic: '/pəˈliːs/', zh: '警察' },
          { word: 'chef', emoji: '👨‍🍳', phonetic: '/ʃef/', zh: '厨师' },
          { word: 'farmer', emoji: '👨‍🌾', phonetic: '/ˈfɑːmə(r)/', zh: '农民' }
        ]
      }
    ]
  },
  {
    id: 11,
    name: 'Level 11',
    subtitle: '奇妙自然',
    emoji: '🌈',
    color: '#FDA7DF',
    desc: '走进森林、花园和四季',
    units: [
      {
        id: '11-1', name: 'Forest', zh: '森林里', emoji: '🌲', theme: '#00B894',
        words: [
          { word: 'fox', emoji: '🦊', phonetic: '/fɒks/', zh: '狐狸' },
          { word: 'wolf', emoji: '🐺', phonetic: '/wʊlf/', zh: '狼' },
          { word: 'hedgehog', emoji: '🦔', phonetic: '/ˈhedʒhɒɡ/', zh: '刺猬' },
          { word: 'deer', emoji: '🦌', phonetic: '/dɪə(r)/', zh: '鹿' },
          { word: 'owl', emoji: '🦉', phonetic: '/aʊl/', zh: '猫头鹰' },
          { word: 'squirrel', emoji: '🐿️', phonetic: '/ˈskwɪrəl/', zh: '松鼠' }
        ]
      },
      {
        id: '11-2', name: 'Garden', zh: '花园里', emoji: '🌻', theme: '#FFC800',
        words: [
          { word: 'sunflower', emoji: '🌻', phonetic: '/ˈsʌnflaʊə(r)/', zh: '向日葵' },
          { word: 'rose', emoji: '🌹', phonetic: '/rəʊz/', zh: '玫瑰' },
          { word: 'tulip', emoji: '🌷', phonetic: '/ˈtjuːlɪp/', zh: '郁金香' },
          { word: 'grass', emoji: '🌱', phonetic: '/ɡrɑːs/', zh: '小草' },
          { word: 'leaf', emoji: '🍃', phonetic: '/liːf/', zh: '叶子' },
          { word: 'seed', emoji: '🫘', phonetic: '/siːd/', zh: '种子' }
        ]
      },
      {
        id: '11-3', name: 'Seasons', zh: '一年四季', emoji: '🍂', theme: '#FF7675',
        words: [
          { word: 'spring', emoji: '🌼', phonetic: '/sprɪŋ/', zh: '春天' },
          { word: 'summer', emoji: '🏖️', phonetic: '/ˈsʌmə(r)/', zh: '夏天' },
          { word: 'autumn', emoji: '🍂', phonetic: '/ˈɔːtəm/', zh: '秋天' },
          { word: 'winter', emoji: '⛄', phonetic: '/ˈwɪntə(r)/', zh: '冬天' },
          { word: 'snowman', emoji: '☃️', phonetic: '/ˈsnəʊmæn/', zh: '雪人' },
          { word: 'acorn', emoji: '🌰', phonetic: '/ˈeɪkɔːn/', zh: '橡果' }
        ]
      }
    ]
  },
  {
    id: 12,
    name: 'Level 12',
    subtitle: '世界探索',
    emoji: '🌍',
    color: '#0984E3',
    desc: '认识世界、方向和奇妙事物',
    units: [
      {
        id: '12-1', name: 'World', zh: '世界各地', emoji: '🗺️', theme: '#0984E3',
        words: [
          { word: 'china', emoji: '🇨🇳', phonetic: '/ˈtʃaɪnə/', zh: '中国' },
          { word: 'japan', emoji: '🇯🇵', phonetic: '/dʒəˈpæn/', zh: '日本' },
          { word: 'france', emoji: '🇫🇷', phonetic: '/frɑːns/', zh: '法国' },
          { word: 'america', emoji: '🇺🇸', phonetic: '/əˈmerɪkə/', zh: '美国' },
          { word: 'london', emoji: '🏰', phonetic: '/ˈlʌndən/', zh: '伦敦' },
          { word: 'pyramid', emoji: '🔻', phonetic: '/ˈpɪrəmɪd/', zh: '金字塔' }
        ]
      },
      {
        id: '12-2', name: 'Directions', zh: '认方向', emoji: '🧭', theme: '#6C5CE7',
        words: [
          { word: 'up', emoji: '⬆️', phonetic: '/ʌp/', zh: '上' },
          { word: 'down', emoji: '⬇️', phonetic: '/daʊn/', zh: '下' },
          { word: 'left', emoji: '⬅️', phonetic: '/left/', zh: '左' },
          { word: 'right', emoji: '➡️', phonetic: '/raɪt/', zh: '右' },
          { word: 'big', emoji: '🔷', phonetic: '/bɪɡ/', zh: '大的' },
          { word: 'small', emoji: '🔹', phonetic: '/smɔːl/', zh: '小的' }
        ]
      },
      {
        id: '12-3', name: 'Magic', zh: '奇妙事物', emoji: '✨', theme: '#FD79A8',
        words: [
          { word: 'rainbow', emoji: '🌈', phonetic: '/ˈreɪnbəʊ/', zh: '彩虹' },
          { word: 'candle', emoji: '🕯️', phonetic: '/ˈkændl/', zh: '蜡烛' },
          { word: 'cloud', emoji: '🌥️', phonetic: '/klaʊd/', zh: '云' },
          { word: 'fire', emoji: '🎆', phonetic: '/ˈfaɪə(r)/', zh: '火' },
          { word: 'ice', emoji: '🥶', phonetic: '/aɪs/', zh: '冰' },
          { word: 'gift', emoji: '🎁', phonetic: '/ɡɪft/', zh: '礼物' }
        ]
      }
    ]
  }
];

/* 成就徽章：condition 由 app.js 根据学习状态计算 */
const BADGES = [
  { id: 'starter', name: '启程小星', emoji: '🌟', desc: '完成第 1 个单元', target: 1, metric: 'units' },
  { id: 'learner', name: '学习达人', emoji: '📚', desc: '完成 3 个单元', target: 3, metric: 'units' },
  { id: 'master', name: '单词大师', emoji: '🏆', desc: '完成 6 个单元', target: 6, metric: 'units' },
  { id: 'star10', name: '十星闪耀', emoji: '✨', desc: '累计获得 10 颗星', target: 10, metric: 'stars' },
  { id: 'star30', name: '星光璀璨', emoji: '💫', desc: '累计获得 30 颗星', target: 30, metric: 'stars' },
  { id: 'streak', name: '坚持小能手', emoji: '🔥', desc: '连续签到 3 天', target: 3, metric: 'streak' }
];

const DAILY_STARS = 3;   // 完成一个单元奖励的星星数
const CHECKIN_STARS = 2; // 每日签到奖励
