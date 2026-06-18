// 模拟localStorage
const localStorage = {
  data: {},
  getItem: function(key) {
    return this.data[key] || null;
  },
  setItem: function(key, value) {
    this.data[key] = value;
  },
  removeItem: function(key) {
    delete this.data[key];
  },
  clear: function() {
    this.data = {};
  }
};

// 读取localStorage中的商机数据
function checkBusinessOpportunities() {
  console.log('=== 检查localStorage中的商机数据 ===');
  
  try {
    // 读取数据
    const businessOpportunitiesStr = localStorage.getItem('businessOpportunities');
    
    if (businessOpportunitiesStr) {
      const businessOpportunities = JSON.parse(businessOpportunitiesStr);
      
      console.log(`共找到 ${businessOpportunities.length} 条商机数据`);
      
      // 显示所有商机的关键信息
      businessOpportunities.forEach((opp, index) => {
        console.log(`\n商机 ${index + 1}:`);
        console.log(`  公司名称: ${opp.companyName || '无'}`);
        console.log(`  关联赛道: ${opp.relatedTracks || '无'}`);
        console.log(`  当前状态: ${opp.currentStatus || '无'}`);
        console.log(`  商机来源: ${opp.opportunitySource || '无'}`);
        console.log(`  公司性质: ${opp.companyNature || '无'}`);
      });
      
      // 检查特定商机
      const targetOpportunities = ['软体机器人', '傲意科技', '天津博雅', '重德智能'];
      console.log('\n=== 检查特定商机 ===');
      
      targetOpportunities.forEach(target => {
        const opp = businessOpportunities.find(opp => opp.companyName === target);
        if (opp) {
          console.log(`\n${target}:`);
          console.log(`  存在: 是`);
          console.log(`  关联赛道: ${opp.relatedTracks || '无'}`);
        } else {
          console.log(`\n${target}:`);
          console.log(`  存在: 否`);
        }
      });
      
    } else {
      console.log('localStorage中没有商机数据');
    }
    
  } catch (error) {
    console.error('读取商机数据时出错:', error.message);
  }
}

// 添加测试商机
function addTestOpportunity() {
  console.log('\n=== 添加测试商机 ===');
  
  try {
    let businessOpportunities = JSON.parse(localStorage.getItem('businessOpportunities') || '[]');
    
    // 检查是否已存在
    const existingOpp = businessOpportunities.find(opp => opp.companyName === '软体机器人');
    if (existingOpp) {
      console.log('"软体机器人"商机已存在');
      return;
    }
    
    // 创建测试商机
    const testOpportunity = {
      key: Date.now().toString(),
      companyName: '软体机器人',
      companyPosition: '研发、生产和销售软体机器人',
      businessName: '软体机器人技术研发',
      companyWebsite: 'www.robot.com',
      registrationArea: '深圳',
      establishmentDate: '2018-01-01',
      opportunitySource: '自主发掘',
      companyNature: '民营',
      currentStatus: '跟进中',
      relatedTracks: 'shang-you-ling-jian-yu-yuan-qi-jian:jing-mi-jia-ju:rou-xing-jia-zhua',
      comparableCompany: 'ABB',
      hasBP: false,
      bpFileName: '',
      bpFileId: '',
      selectAll: false,
      ipoPreparing: false,
      ipoReviewing: false,
      ipoPausing: false,
      ipoStopping: false,
      willingToBeAcquired: false,
      shareholdersExit: false,
      unableToOperate: false,
      legalRepresentative: '张总',
      unifiedSocialCreditCode: '91440300MA5EXAMPLE',
      shareholderCount: '5',
      registeredCapital: '1000万',
      registeredCurrency: '人民币',
      paidInCapital: '500万',
      patents: '10',
      copyrights: '5',
      equityPledge: '无',
      legalLawsuits: '无',
      executedPerson: '无',
      founders: ['张总', '李总'],
      companyIntroduction: '专业从事软体机器人技术研发的高科技企业'
    };
    
    businessOpportunities.push(testOpportunity);
    localStorage.setItem('businessOpportunities', JSON.stringify(businessOpportunities));
    console.log('"软体机器人"测试商机已添加');
    
  } catch (error) {
    console.error('添加测试商机时出错:', error.message);
  }
}

// 路径转换测试
function testTrackPathConversion() {
  console.log('\n=== 测试赛道路径转换 ===');
  
  const trackPathLabel = '上游：零件与元器件/精密夹具/柔性夹爪';
  const trackPathValue = trackPathLabel.toLowerCase().replace(/[\s:：]/g, '-').replace(/\//g, ':');
  
  console.log(`label格式: ${trackPathLabel}`);
  console.log(`value格式: ${trackPathValue}`);
  console.log(`预期匹配: shang-you-ling-jian-yu-yuan-qi-jian:jing-mi-jia-ju:rou-xing-jia-zhua`);
  console.log(`是否匹配: ${trackPathValue === 'shang-you-ling-jian-yu-yuan-qi-jian:jing-mi-jia-ju:rou-xing-jia-zhua'}`);
}

// 模拟从localStorage文件读取数据（如果存在）
import fs from 'fs';
import path from 'path';

// 检查是否存在localStorage数据文件
const localStorageFilePath = path.join(path.dirname(new URL(import.meta.url).pathname), 'localStorage.json');
if (fs.existsSync(localStorageFilePath)) {
  try {
    const localStorageData = JSON.parse(fs.readFileSync(localStorageFilePath, 'utf8'));
    localStorage.data = localStorageData;
    console.log('已从localStorage.json加载数据');
  } catch (error) {
    console.error('读取localStorage.json时出错:', error.message);
  }
}

// 执行检查
checkBusinessOpportunities();
testTrackPathConversion();

// 保存localStorage数据到文件
fs.writeFileSync(localStorageFilePath, JSON.stringify(localStorage.data, null, 2));
console.log('\nlocalStorage数据已保存到localStorage.json');

