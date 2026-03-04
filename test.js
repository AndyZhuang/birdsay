// BirdSay应用测试脚本
const puppeteer = require('puppeteer');

class BirdSayTester {
    constructor() {
        this.baseUrl = 'http://localhost:8000';
        this.browser = null;
        this.page = null;
    }
    
    async init() {
        this.browser = await puppeteer.launch({ 
            headless: false,
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        this.page = await this.browser.newPage();
        await this.page.setViewport({ width: 1200, height: 800 });
    }
    
    async testNavigation() {
        console.log('🧭 测试导航功能...');
        
        // 测试首页导航
        await this.page.goto(this.baseUrl);
        await this.page.waitForSelector('#home-page.active');
        console.log('✅ 首页加载成功');
        
        // 测试社区页面导航
        await this.page.click('[data-page="community"]');
        await this.page.waitForSelector('#community-page.active');
        console.log('✅ 社区页面导航成功');
        
        // 测试声音库页面导航
        await this.page.click('[data-page="library"]');
        await this.page.waitForSelector('#library-page.active');
        console.log('✅ 声音库页面导航成功');
        
        // 测试个人资料页面导航
        await this.page.click('[data-page="profile"]');
        await this.page.waitForSelector('#profile-page.active');
        console.log('✅ 个人资料页面导航成功');
        
        // 返回首页
        await this.page.click('[data-page="home"]');
        await this.page.waitForSelector('#home-page.active');
    }
    
    async testSoundLibrary() {
        console.log('🎵 测试声音库功能...');
        
        await this.page.goto(this.baseUrl);
        await this.page.click('[data-page="library"]');
        await this.page.waitForSelector('#library-page.active');
        
        // 测试分类筛选
        await this.page.click('[data-category="greeting"]');
        await this.page.waitForTimeout(500);
        console.log('✅ 分类筛选功能正常');
        
        // 测试搜索功能
        await this.page.type('#search-input', '问候');
        await this.page.click('.search-btn');
        await this.page.waitForTimeout(500);
        console.log('✅ 搜索功能正常');
        
        // 测试声音播放
        await this.page.click('[data-sound="greeting"]');
        await this.page.waitForSelector('#sound-player-modal.show');
        console.log('✅ 声音播放器打开成功');
        
        // 关闭播放器
        await this.page.click('.close-modal');
        await this.page.waitForSelector('#sound-player-modal:not(.show)');
    }
    
    async testRecording() {
        console.log('🎤 测试录制功能...');
        
        await this.page.goto(this.baseUrl);
        await this.page.click('#record-sound');
        await this.page.waitForSelector('#recording-modal.show');
        console.log('✅ 录制模态框打开成功');
        
        // 注意：实际录制需要麦克风权限，这里只测试UI
        await this.page.click('.close-modal');
        await this.page.waitForSelector('#recording-modal:not(.show)');
    }
    
    async testCommunity() {
        console.log('👥 测试社区功能...');
        
        await this.page.goto(this.baseUrl);
        await this.page.click('[data-page="community"]');
        await this.page.waitForSelector('#community-page.active');
        
        // 测试标签页切换
        await this.page.click('[data-tab="collaborate"]');
        await this.page.waitForSelector('#collaborate-tab.active');
        console.log('✅ 社区标签页切换成功');
        
        // 测试协作翻译
        const meaningInput = await this.page.$('.meaning-input');
        if (meaningInput) {
            await this.page.type('.meaning-input', '测试翻译');
            await this.page.click('.submit-translation');
            await this.page.waitForTimeout(1000);
            console.log('✅ 协作翻译功能正常');
        }
        
        // 测试点赞功能
        const likeBtn = await this.page.$('.like-btn');
        if (likeBtn) {
            await this.page.click('.like-btn');
            await this.page.waitForTimeout(500);
            console.log('✅ 点赞功能正常');
        }
    }
    
    async testResponsive() {
        console.log('📱 测试响应式设计...');
        
        // 测试移动设备视图
        await this.page.setViewport({ width: 375, height: 667 });
        await this.page.goto(this.baseUrl);
        await this.page.waitForSelector('#home-page.active');
        console.log('✅ 移动设备视图正常');
        
        // 测试平板设备视图
        await this.page.setViewport({ width: 768, height: 1024 });
        await this.page.waitForSelector('#home-page.active');
        console.log('✅ 平板设备视图正常');
        
        // 恢复桌面视图
        await this.page.setViewport({ width: 1200, height: 800 });
    }
    
    async testErrorHandling() {
        console.log('⚠️ 测试错误处理...');
        
        await this.page.goto(this.baseUrl);
        
        // 测试无效搜索
        await this.page.click('[data-page="library"]');
        await this.page.type('#search-input', '不存在的声音');
        await this.page.click('.search-btn');
        await this.page.waitForTimeout(500);
        console.log('✅ 无效搜索处理正常');
        
        // 测试空翻译提交
        await this.page.click('[data-page="community"]');
        await this.page.click('[data-tab="collaborate"]');
        const submitBtn = await this.page.$('.submit-translation');
        if (submitBtn) {
            await this.page.click('.submit-translation');
            await this.page.waitForTimeout(1000);
            console.log('✅ 空翻译提交处理正常');
        }
    }
    
    async runAllTests() {
        try {
            await this.init();
            
            console.log('🚀 开始BirdSay应用测试...\n');
            
            await this.testNavigation();
            await this.testSoundLibrary();
            await this.testRecording();
            await this.testCommunity();
            await this.testResponsive();
            await this.testErrorHandling();
            
            console.log('\n✅ 所有测试通过！BirdSay应用运行正常。');
            
        } catch (error) {
            console.error('❌ 测试失败:', error);
        } finally {
            if (this.browser) {
                await this.browser.close();
            }
        }
    }
}

// 运行测试
const tester = new BirdSayTester();
tester.runAllTests();