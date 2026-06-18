// 测试赛道数据同步功能
// 1. 在localStorage中添加包含"柔性夹爪"的赛道数据
// 2. 模拟生成赛道路径
// 3. 检查是否能正确生成"上游：零件与元器件/精密夹具/柔性夹爪"路径

// 模拟generateTrackPaths函数
function generateTrackPaths(nodes, parentPath = '') {
  let paths = [];
  nodes.forEach(node => {
    const currentPath = parentPath ? `${parentPath}/${node.name}` : `${node.level}: ${node.name}`;
    const value = currentPath.toLowerCase().replace(/[\s:]/g, '-').replace(/\//g, ':');
    paths.push({ value, label: currentPath });
    if (node.children && node.children.length > 0) {
      paths = paths.concat(generateTrackPaths(node.children, currentPath));
    }
  });
  return paths;
}

// 模拟loadTrackTreeData函数
function loadTrackTreeData() {
  const data = localStorage.getItem('track_graph_database');
  return data ? JSON.parse(data) : [];
}

// 测试数据 - 包含"柔性夹爪"的赛道数据
const testTrackData = [
  {
    "id": "track-1",
    "name": "零件与元器件",
    "level": "上游",
    "marketSize": "500亿",
    "companyCount": 120,
    "children": [
      {
        "id": "track-1-1",
        "name": "精密夹具",
        "level": "上游",
        "marketSize": "120亿",
        "companyCount": 35,
        "children": [
          {
            "id": "track-1-1-1",
            "name": "液压夹具",
            "level": "上游",
            "marketSize": "40亿",
            "companyCount": 12
          },
          {
            "id": "track-1-1-2",
            "name": "气动夹具",
            "level": "上游",
            "marketSize": "35亿",
            "companyCount": 10
          },
          {
            "id": "track-1-1-3",
            "name": "电驱动夹具",
            "level": "上游",
            "marketSize": "45亿",
            "companyCount": 13,
            "children": [
              {
                "id": "track-1-1-3-1",
                "name": "伺服驱动夹具",
                "level": "上游",
                "marketSize": "25亿",
                "companyCount": 8
              },
              {
                "id": "track-1-1-3-2",
                "name": "步进驱动夹具",
                "level": "上游",
                "marketSize": "20亿",
                "companyCount": 5
              }
            ]
          },
          {
            "id": "track-1-1-4",
            "name": "柔性夹爪",
            "level": "上游",
            "marketSize": "30亿",
            "companyCount": 10
          }
        ]
      }
    ]
  }
];

// 执行测试
console.log('开始测试赛道数据同步功能...');

// 1. 将测试数据存入localStorage
localStorage.setItem('track_graph_database', JSON.stringify(testTrackData));
console.log('已将测试数据存入localStorage');

// 2. 加载赛道数据
const trackData = loadTrackTreeData();
console.log('加载的赛道数据:', trackData);

// 3. 生成赛道路径
const trackPaths = generateTrackPaths(trackData);
console.log('生成的赛道路径:', trackPaths);

// 4. 检查是否包含"柔性夹爪"的路径
const targetPath = trackPaths.find(path => path.label.includes('柔性夹爪'));
if (targetPath) {
  console.log('✅ 成功找到柔性夹爪赛道:', targetPath);
  if (targetPath.label === '上游: 零件与元器件/精密夹具/柔性夹爪') {
    console.log('✅ 赛道路径完全匹配预期:', targetPath.label);
  } else {
    console.log('⚠️ 赛道路径不完全匹配预期:', targetPath.label);
  }
} else {
  console.log('❌ 未找到柔性夹爪赛道');
}

// 5. 检查生成的value是否符合预期
if (targetPath) {
  const expectedValue = '上游-零件与元器件:精密夹具:柔性夹爪';
  if (targetPath.value === expectedValue) {
    console.log('✅ 赛道value完全匹配预期:', targetPath.value);
  } else {
    console.log('⚠️ 赛道value不完全匹配预期:', targetPath.value, '预期:', expectedValue);
  }
}

// 清理测试数据
localStorage.removeItem('track_graph_database');
console.log('已清理测试数据');
