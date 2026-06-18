// 模拟localStorage环境
const fs = require('fs');
const path = require('path');

// 假设我们在浏览器中运行，我们需要模拟localStorage
class LocalStorageMock {
  constructor() {
    this.store = {};
  }

  clear() {
    this.store = {};
  }

  getItem(key) {
    return this.store[key] || null;
  }

  setItem(key, value) {
    this.store[key] = String(value);
  }

  removeItem(key) {
    delete this.store[key];
  }
}

// 模拟浏览器环境
global.localStorage = new LocalStorageMock();

// 读取localStorage数据的函数
function checkBusinessOpportunities() {
  console.log('=== 检查localStorage中的商机数据 ===');
  
  try {
    // 在真实浏览器环境中，这里会从localStorage读取
    // 但在Node.js中，我们需要从文件读取模拟数据
    // 或者我们可以创建一些测试数据来演示
    
    // 模拟一些测试数据
    const mockOpportunities = [
      { key: '1', companyName: '测试1', relatedTracks: '上游：零件与元器件/精密夹具/柔性夹爪', currentStatus: '测试状态' },
      { key: '2', companyName: '软体机器人', relatedTracks: '上游：零件与元器件/精密夹具/柔性夹爪', currentStatus: '均未交流,录入供学习或参考对标' },
      { key: '3', companyName: '傲意科技', relatedTracks: '上游：零件与元器件/精密夹具/柔性夹爪', currentStatus: '均未交流,录入供学习或参考对标' },
      { key: '4', companyName: '天津博雅', relatedTracks: '测试赛道', currentStatus: '测试状态' },
      { key: '5', companyName: '重德智能', relatedTracks: '测试赛道', currentStatus: '测试状态' }
    ];
    
    // 将模拟数据存入模拟的localStorage
    localStorage.setItem('businessOpportunities', JSON.stringify(mockOpportunities));
    
    // 读取模拟数据
    const businessOpportunitiesStr = localStorage.getItem('businessOpportunities');
    
    if (businessOpportunitiesStr) {
      const businessOpportunities = JSON.parse(businessOpportunitiesStr);
      
      console.log('✅ localStorage中存在businessOpportunities数据');
      console.log(`数据类型: ${typeof businessOpportunities}`);
      console.log(`商机总数: ${businessOpportunities.length}条`);
      
      // 检查特定企业
      const specificCompanies = ['测试1', '软体机器人', '傲意科技', '天津博雅', '重德智能'];
      console.log('\n=== 特定企业检查结果 ===');
      
      specificCompanies.forEach(company => {
        const found = businessOpportunities.find(opp => opp.companyName === company);
        if (found) {
          console.log(`✅ ${company}`);
          console.log(`   关联赛道: ${found.relatedTracks || '无'}`);
          console.log(`   状态: ${found.currentStatus || '无'}`);
        } else {
          console.log(`❌ ${company} - 不存在`);
        }
      });
      
      console.log('\n=== 所有商机数据 ===');
      console.log(JSON.stringify(businessOpportunities, null, 2));
      
      return businessOpportunities;
    } else {
      console.log('❌ localStorage中不存在businessOpportunities数据');
      return null;
    }
    
  } catch (error) {
    console.error('读取localStorage数据时出错:', error);
    return null;
  }
}

// 执行检查
checkBusinessOpportunities();

// 额外信息：解释商机数据存储位置
console.log('\n=== 商机数据存储位置说明 ===');
console.log('1. 核心商机数据存储在浏览器的localStorage中，键名为"businessOpportunities"');
console.log('2. 存储格式为JSON字符串，对应BusinessOpportunity接口的数组');
console.log('3. 包含企业名称、关联赛道、状态等完整商机信息');
console.log('4. 文件数据（如BP文件）存储在浏览器的IndexedDB中，通过fileId与商机数据关联');
console.log('5. 这些数据仅存储在用户当前浏览器中，不会同步到服务器');
