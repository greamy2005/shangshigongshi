// 在浏览器控制台中运行的赛道清理脚本
// 用于分析赛道图谱数据与商机数据，找出并删除不在赛道图谱中的赛道

// 简单的赛道生成函数
function generateTrackPaths(nodes, parentPath = '') {
    let paths = [];
    
    nodes.forEach(node => {
        // 构建当前节点的路径
        const currentPath = parentPath ? `${parentPath}/${node.name}` : `${node.level}：${node.name}`;
        
        // 生成value格式
        // 注意：这里应该使用与项目中相同的拼音转换逻辑
        // 但在浏览器控制台中无法直接导入pinyin库，所以使用简单的模拟
        const pinyinPath = currentPath.toLowerCase().replace(/[\s:：]/g, '-').replace(/\//g, ':');
        
        // 替换中文为拼音（简化版）
        const simplePinyinPath = pinyinPath
            .replace(/上游/g, 'shangyou')
            .replace(/中游/g, 'zhongyou')
            .replace(/下游/g, 'xiayou')
            .replace(/零件与元器件/g, 'lingjianyuyuanqijian')
            .replace(/精密夹具/g, 'jingmijiaju')
            .replace(/柔性夹爪/g, 'rouxingjiazhua')
            .replace(/液压夹具/g, 'yeyajiaju')
            .replace(/气动夹具/g, 'qidongjiaju')
            .replace(/电驱动夹具/g, 'diandongqudongjiaju')
            .replace(/伺服驱动夹具/g, 'sifudianqudongjiaju')
            .replace(/步进驱动夹具/g, 'bujindongjiaju')
            .replace(/电机/g, 'dianji')
            .replace(/步进电机/g, 'bujindianji')
            .replace(/伺服电机/g, 'sifudianji')
            .replace(/直流电机/g, 'zhiliudianji')
            .replace(/无框力矩电机/g, 'wukuanglijudianji')
            .replace(/空心杯电机/g, 'kongxingbeidianji')
            .replace(/传感器/g, 'chuanganqi')
            .replace(/智能装备制造/g, 'zhinengzhuangbeizhizao')
            .replace(/工业机器人/g, 'gongyejiren')
            .replace(/六轴机器人/g, 'liuzhoujiren')
            .replace(/协作机器人/g, 'xiezuojiren')
            .replace(/SCARA机器人/g, 'scarajiren')
            .replace(/自动化生产线/g, 'zidonghuashengchanxian');
        
        // 添加到路径列表
        paths.push({ value: simplePinyinPath, label: currentPath });
        
        // 处理子节点
        if (node.children && node.children.length > 0) {
            const childPaths = generateTrackPaths(node.children, currentPath);
            paths = paths.concat(childPaths);
        }
    });
    
    return paths;
}

// 主函数：清理赛道数据
function cleanupTracks() {
    console.log('=== 开始清理赛道数据 ===');
    
    // 1. 加载赛道图谱数据
    const trackGraphData = localStorage.getItem('track_graph_database');
    if (!trackGraphData) {
        console.error('未找到赛道图谱数据');
        return;
    }
    
    const trackGraph = JSON.parse(trackGraphData);
    console.log(`赛道图谱中节点数量：${trackGraph.length}`);
    
    // 2. 生成所有有效赛道选项
    const allTrackOptions = generateTrackPaths(trackGraph);
    const validTrackValues = new Set(allTrackOptions.map(option => option.value));
    console.log(`赛道图谱中的有效赛道数量：${validTrackValues.size}`);
    
    // 3. 加载商机数据
    const businessOpportunities = localStorage.getItem('businessOpportunities');
    if (!businessOpportunities) {
        console.error('未找到商机数据');
        return;
    }
    
    const opportunities = JSON.parse(businessOpportunities);
    console.log(`商机数据数量：${opportunities.length}`);
    
    // 4. 找出所有使用的赛道值
    const usedTracks = new Set();
    opportunities.forEach(opp => {
        if (opp.relatedTracks) {
            usedTracks.add(opp.relatedTracks);
        }
    });
    console.log(`商机中使用的赛道数量：${usedTracks.size}`);
    
    // 5. 找出不匹配的赛道
    const mismatchedTracks = Array.from(usedTracks).filter(track => !validTrackValues.has(track));
    console.log(`\n=== 不匹配的赛道（共${mismatchedTracks.length}个） ===`);
    
    if (mismatchedTracks.length > 0) {
        mismatchedTracks.forEach((track, index) => {
            console.log(`${index + 1}. ${track}`);
        });
        
        // 6. 找出使用了不匹配赛道的商机
        const problematicOpportunities = opportunities.filter(opp => {
            return opp.relatedTracks && mismatchedTracks.includes(opp.relatedTracks);
        });
        
        console.log(`\n=== 使用了不匹配赛道的商机（共${problematicOpportunities.length}个） ===`);
        problematicOpportunities.forEach((opp, index) => {
            console.log(`${index + 1}. ${opp.companyName} - 关联赛道：${opp.relatedTracks}`);
        });
        
        // 7. 清理商机数据
        const cleanedOpportunities = opportunities.filter(opp => {
            return !opp.relatedTracks || validTrackValues.has(opp.relatedTracks);
        });
        
        // 8. 保存清理后的数据
        localStorage.setItem('businessOpportunities', JSON.stringify(cleanedOpportunities));
        
        const removedCount = opportunities.length - cleanedOpportunities.length;
        console.log(`\n=== 清理结果 ===`);
        console.log(`清理前商机数量：${opportunities.length}`);
        console.log(`清理后商机数量：${cleanedOpportunities.length}`);
        console.log(`删除了 ${removedCount} 个使用了不在赛道图谱中的赛道的商机`);
        
    } else {
        console.log('✅ 所有赛道都匹配，无需清理');
    }
    
    console.log('\n=== 清理完成 ===');
}

// 运行清理函数
cleanupTracks();
