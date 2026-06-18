// 用于分析赛道数据的脚本
// 需要先将localStorage数据导出为JSON文件
const fs = require('fs');

// 模拟localStorage数据
// 注意：需要手动将浏览器中的localStorage数据导出到以下文件
const TRACK_GRAPH_FILE = 'track_graph_data.json';
const OPPORTUNITY_FILE = 'opportunity_data.json';

// 检查文件是否存在
if (!fs.existsSync(TRACK_GRAPH_FILE)) {
    console.error(`错误：未找到赛道图谱数据文件 ${TRACK_GRAPH_FILE}`);
    console.error('请将浏览器中localStorage的track_graph_database数据导出到该文件');
    process.exit(1);
}

if (!fs.existsSync(OPPORTUNITY_FILE)) {
    console.error(`错误：未找到商机数据文件 ${OPPORTUNITY_FILE}`);
    console.error('请将浏览器中localStorage的businessOpportunities数据导出到该文件');
    process.exit(1);
}

// 加载数据
const trackGraphData = JSON.parse(fs.readFileSync(TRACK_GRAPH_FILE, 'utf8'));
const opportunityData = JSON.parse(fs.readFileSync(OPPORTUNITY_FILE, 'utf8'));

// 简单的拼音转换函数（模拟pinyin库的功能）
function simplePinyin(text) {
    // 这里使用简单的映射，实际应用中需要使用完整的拼音转换库
    const pinyinMap = {
        '上游': 'shangyou',
        '中游': 'zhongyou',
        '下游': 'xiayou',
        '零件与元器件': 'lingjianyuyuanqijian',
        '精密夹具': 'jingmijiaju',
        '柔性夹爪': 'rouxingjiazhua',
        '液压夹具': 'yeyajiaju',
        '气动夹具': 'qidongjiaju',
        '电驱动夹具': 'diandongqudongjiaju',
        '伺服驱动夹具': 'sifudianqudongjiaju',
        '步进驱动夹具': 'bujindongjiaju',
        '电机': 'dianji',
        '步进电机': 'bujindianji',
        '伺服电机': 'sifudianji',
        '直流电机': 'zhiliudianji',
        '无框力矩电机': 'wukuanglijudianji',
        '空心杯电机': 'kongxingbeidianji',
        '传感器': 'chuanganqi',
        '智能装备制造': 'zhinengzhuangbeizhizao',
        '工业机器人': 'gongyejiren',
        '六轴机器人': 'liuzhoujiren',
        '协作机器人': 'xiezuojiren',
        'SCARA机器人': 'scarajiren',
        '自动化生产线': 'zidonghuashengchanxian'
    };
    
    let result = text;
    Object.keys(pinyinMap).forEach(key => {
        result = result.replace(key, pinyinMap[key]);
    });
    return result;
}

// 生成赛道路径的递归函数
function generateTrackPaths(nodes, parentPath = '') {
    let paths = [];
    
    nodes.forEach(node => {
        // 构建当前节点的路径
        const currentPath = parentPath ? `${parentPath}/${node.name}` : `${node.level}：${node.name}`;
        
        // 转换为拼音
        const pinyinPath = simplePinyin(currentPath);
        
        // 生成value格式
        const value = pinyinPath.toLowerCase().replace(/[\s:：]/g, '-').replace(/\//g, ':');
        
        // 添加到路径列表
        paths.push({ value, label: currentPath });
        
        // 处理子节点
        if (node.children && node.children.length > 0) {
            const childPaths = generateTrackPaths(node.children, currentPath);
            paths = paths.concat(childPaths);
        }
    });
    
    return paths;
}

// 分析赛道数据
function analyzeTracks() {
    console.log('=== 赛道数据分析 ===');
    
    // 生成所有赛道选项
    const allTrackOptions = generateTrackPaths(trackGraphData);
    const validTrackValues = new Set(allTrackOptions.map(option => option.value));
    
    console.log(`赛道图谱中的赛道数量：${validTrackValues.size}`);
    
    // 找出所有使用的赛道值
    const usedTracks = new Set();
    opportunityData.forEach(opp => {
        if (opp.relatedTracks) {
            usedTracks.add(opp.relatedTracks);
        }
    });
    
    console.log(`商机中使用的赛道数量：${usedTracks.size}`);
    
    // 找出不匹配的赛道
    const mismatchedTracks = Array.from(usedTracks).filter(track => !validTrackValues.has(track));
    
    console.log(`\n=== 不匹配的赛道（共${mismatchedTracks.length}个） ===`);
    if (mismatchedTracks.length > 0) {
        mismatchedTracks.forEach((track, index) => {
            console.log(`${index + 1}. ${track}`);
        });
    } else {
        console.log('✅ 所有赛道都匹配');
    }
    
    // 找出使用了不匹配赛道的商机
    const problematicOpportunities = opportunityData.filter(opp => {
        return opp.relatedTracks && mismatchedTracks.includes(opp.relatedTracks);
    });
    
    console.log(`\n=== 使用了不匹配赛道的商机（共${problematicOpportunities.length}个） ===`);
    if (problematicOpportunities.length > 0) {
        problematicOpportunities.forEach((opp, index) => {
            console.log(`${index + 1}. ${opp.companyName} - 关联赛道：${opp.relatedTracks}`);
        });
    } else {
        console.log('✅ 所有商机使用的赛道都在赛道图谱中');
    }
    
    // 输出统计信息
    console.log(`\n=== 统计信息 ===`);
    console.log(`总商机数量：${opportunityData.length}`);
    console.log(`使用了不匹配赛道的商机数量：${problematicOpportunities.length}`);
    console.log(`需要删除的商机比例：${((problematicOpportunities.length / opportunityData.length) * 100).toFixed(2)}%`);
    
    // 生成清理后的数据
    const cleanedOpportunities = opportunityData.filter(opp => {
        return !opp.relatedTracks || validTrackValues.has(opp.relatedTracks);
    });
    
    // 保存清理后的数据
    fs.writeFileSync('cleaned_opportunity_data.json', JSON.stringify(cleanedOpportunities, null, 2));
    console.log(`\n✅ 清理后的数据已保存到 cleaned_opportunity_data.json`);
    console.log(`清理前商机数量：${opportunityData.length}`);
    console.log(`清理后商机数量：${cleanedOpportunities.length}`);
    console.log(`删除了 ${opportunityData.length - cleanedOpportunities.length} 个商机`);
}

// 执行分析
analyzeTracks();
