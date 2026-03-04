// BirdSay App - 凤头鹦鹉翻译器
class BirdSayApp {
    constructor() {
        this.currentPage = 'home';
        this.isRecording = false;
        this.audioContext = null;
        this.mediaRecorder = null;
        this.audioChunks = [];
        this.recognitionHistory = [];
        this.userProfile = {
            username: '鹦鹉爱好者',
            level: '初级翻译师',
            contributions: 12,
            points: 89,
            likes: 5
        };
        
        // 预设声音库
        this.soundLibrary = {
            greeting: {
                title: '问候叫声',
                description: '你好，我在这里',
                category: 'greeting',
                audioUrl: this.generateMockAudioUrl('greeting')
            },
            food: {
                title: '求食叫声',
                description: '我饿了，想要食物',
                category: 'food',
                audioUrl: this.generateMockAudioUrl('food')
            },
            warning: {
                title: '警报叫声',
                description: '有危险，注意',
                category: 'warning',
                audioUrl: this.generateMockAudioUrl('warning')
            },
            play: {
                title: '玩耍叫声',
                description: '一起玩吧，很开心',
                category: 'play',
                audioUrl: this.generateMockAudioUrl('play')
            }
        };
        
        // 社区数据
        this.communityPosts = [
            {
                id: 1,
                username: '鹦鹉爱好者',
                avatar: '🦜',
                time: '2小时前',
                content: '我的凤头鹦鹉今天学会了新的叫声！听起来像是在说"你好"',
                audioUrl: this.generateMockAudioUrl('user1'),
                tags: ['问候', '学习'],
                likes: 23
            }
        ];
        
        this.untranslatedSounds = [
            {
                id: 1,
                username: '用户小明',
                time: '1小时前',
                audioUrl: this.generateMockAudioUrl('untranslated1')
            }
        ];
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.initializeAudio();
        this.loadUserData();
        this.updateUI();
    }
    
    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const page = e.currentTarget.dataset.page;
                this.navigateToPage(page);
            });
        });
        
        // Quick Actions
        document.getElementById('play-sounds').addEventListener('click', () => {
            this.navigateToPage('library');
        });
        
        document.getElementById('record-sound').addEventListener('click', () => {
            this.openRecordingModal();
        });
        
        // Modal Controls
        document.querySelectorAll('.close-modal').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.closeModal(e.target.closest('.modal'));
            });
        });
        
        // Recording Controls
        document.getElementById('start-recording').addEventListener('click', () => {
            this.startRecording();
        });
        
        document.getElementById('stop-recording').addEventListener('click', () => {
            this.stopRecording();
        });
        
        // Community Tabs
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tab = e.currentTarget.dataset.tab;
                this.switchCommunityTab(tab);
            });
        });
        
        // Category Filters
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const category = e.currentTarget.dataset.category;
                this.filterSounds(category);
            });
        });
        
        // Sound Play Buttons
        document.querySelectorAll('.play-sound-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const sound = e.currentTarget.dataset.sound;
                this.playSound(sound);
            });
        });
        
        // Search
        document.querySelector('.search-btn').addEventListener('click', () => {
            this.searchSounds();
        });
        
        document.getElementById('search-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.searchSounds();
            }
        });
        
        // Translation Submit
        document.querySelectorAll('.submit-translation').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.submitTranslation(e.target);
            });
        });
        
        // Recognition Actions
        document.getElementById('share-result').addEventListener('click', () => {
            this.shareRecognitionResult();
        });
        
        document.getElementById('correct-result').addEventListener('click', () => {
            this.correctRecognitionResult();
        });
        
        // Player Controls
        document.getElementById('play-pause').addEventListener('click', () => {
            this.togglePlayPause();
        });
        
        document.querySelector('.save-meaning-btn').addEventListener('click', () => {
            this.saveMeaning();
        });
        
        // Like Buttons
        document.querySelectorAll('.like-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.toggleLike(e.currentTarget);
            });
        });
    }
    
    initializeAudio() {
        try {
            window.AudioContext = window.AudioContext || window.webkitAudioContext;
            this.audioContext = new AudioContext();
        } catch (error) {
            console.error('Web Audio API not supported:', error);
        }
    }
    
    navigateToPage(page) {
        // Update navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-page="${page}"]`).classList.add('active');
        
        // Update pages
        document.querySelectorAll('.page').forEach(p => {
            p.classList.remove('active');
        });
        document.getElementById(`${page}-page`).classList.add('active');
        
        this.currentPage = page;
    }
    
    openRecordingModal() {
        document.getElementById('recording-modal').classList.add('show');
    }
    
    closeModal(modal) {
        modal.classList.remove('show');
    }
    
    async startRecording() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            this.mediaRecorder = new MediaRecorder(stream);
            this.audioChunks = [];
            
            this.mediaRecorder.ondataavailable = (event) => {
                this.audioChunks.push(event.data);
            };
            
            this.mediaRecorder.onstop = () => {
                const audioBlob = new Blob(this.audioChunks, { type: 'audio/wav' });
                this.processRecordedAudio(audioBlob);
            };
            
            this.mediaRecorder.start();
            this.isRecording = true;
            
            // Update UI
            document.getElementById('start-recording').disabled = true;
            document.getElementById('stop-recording').disabled = false;
            document.querySelector('#recording-status p').textContent = '正在录制...';
            this.startWaveformAnimation();
            
        } catch (error) {
            console.error('Error starting recording:', error);
            alert('无法访问麦克风，请检查权限设置');
        }
    }
    
    stopRecording() {
        if (this.mediaRecorder && this.isRecording) {
            this.mediaRecorder.stop();
            this.isRecording = false;
            
            // Update UI
            document.getElementById('start-recording').disabled = false;
            document.getElementById('stop-recording').disabled = true;
            document.querySelector('#recording-status p').textContent = '录制完成，正在处理...';
            this.stopWaveformAnimation();
        }
    }
    
    startWaveformAnimation() {
        const canvas = document.getElementById('waveform');
        const ctx = canvas.getContext('2d');
        let animationId;
        
        const drawWaveform = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.strokeStyle = '#667eea';
            ctx.lineWidth = 2;
            ctx.beginPath();
            
            for (let i = 0; i < canvas.width; i++) {
                const amplitude = Math.random() * 40 + 10;
                const y = canvas.height / 2 + (Math.random() - 0.5) * amplitude;
                
                if (i === 0) {
                    ctx.moveTo(i, y);
                } else {
                    ctx.lineTo(i, y);
                }
            }
            
            ctx.stroke();
            
            if (this.isRecording) {
                animationId = requestAnimationFrame(drawWaveform);
            }
        };
        
        drawWaveform();
    }
    
    stopWaveformAnimation() {
        // Animation will stop automatically when isRecording is false
    }
    
    processRecordedAudio(audioBlob) {
        // 模拟音频识别过程
        setTimeout(() => {
            this.closeModal(document.getElementById('recording-modal'));
            this.showRecognitionResult();
        }, 2000);
    }
    
    showRecognitionResult() {
        // 模拟识别结果
        const results = [
            { type: '问候叫声', confidence: 85, meaning: '你好，我在这里' },
            { type: '求食叫声', confidence: 92, meaning: '我饿了，想要食物' },
            { type: '警报叫声', confidence: 78, meaning: '有危险，注意' },
            { type: '玩耍叫声', confidence: 88, meaning: '一起玩吧，很开心' }
        ];
        
        const result = results[Math.floor(Math.random() * results.length)];
        
        document.getElementById('recognition-type').textContent = result.type;
        document.getElementById('recognition-confidence').textContent = result.confidence + '%';
        document.getElementById('recognition-meaning').textContent = result.meaning;
        
        document.getElementById('recognition-modal').classList.add('show');
        
        // 添加到识别历史
        this.addToRecognitionHistory(result);
    }
    
    addToRecognitionHistory(result) {
        this.recognitionHistory.unshift({
            type: result.type,
            confidence: result.confidence,
            time: '刚刚'
        });
        
        // 只保留最近5条记录
        if (this.recognitionHistory.length > 5) {
            this.recognitionHistory.pop();
        }
        
        this.updateRecentList();
    }
    
    updateRecentList() {
        const recentList = document.getElementById('recent-list');
        recentList.innerHTML = '';
        
        this.recognitionHistory.forEach(item => {
            const recognitionItem = document.createElement('div');
            recognitionItem.className = 'recognition-item';
            recognitionItem.innerHTML = `
                <div class="sound-info">
                    <span class="sound-type">${item.type}</span>
                    <span class="confidence">${item.confidence}%</span>
                </div>
                <div class="sound-time">${item.time}</div>
            `;
            recentList.appendChild(recognitionItem);
        });
    }
    
    switchCommunityTab(tab) {
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
        
        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`${tab}-tab`).classList.add('active');
    }
    
    filterSounds(category) {
        // Update filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-category="${category}"]`).classList.add('active');
        
        // Filter sound cards
        const soundCards = document.querySelectorAll('.sound-card');
        soundCards.forEach(card => {
            if (category === 'all' || card.dataset.category === category) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    }
    
    searchSounds() {
        const searchTerm = document.getElementById('search-input').value.toLowerCase();
        const soundCards = document.querySelectorAll('.sound-card');
        
        soundCards.forEach(card => {
            const title = card.querySelector('h4').textContent.toLowerCase();
            const description = card.querySelector('p').textContent.toLowerCase();
            
            if (title.includes(searchTerm) || description.includes(searchTerm)) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    }
    
    playSound(soundType) {
        const sound = this.soundLibrary[soundType];
        if (sound) {
            this.openSoundPlayer(sound);
        }
    }
    
    openSoundPlayer(sound) {
        document.getElementById('sound-title').textContent = sound.title;
        document.getElementById('sound-description').textContent = sound.description;
        document.getElementById('meaning-text').value = sound.description;
        
        document.getElementById('sound-player-modal').classList.add('show');
        
        // 模拟音频播放
        this.simulateAudioPlayback();
    }
    
    simulateAudioPlayback() {
        const playBtn = document.getElementById('play-pause');
        const progressBar = document.querySelector('.progress');
        const timeDisplay = document.querySelector('.time-display');
        
        let isPlaying = false;
        let progress = 0;
        const duration = 3; // 3秒音频
        
        const updateProgress = () => {
            if (isPlaying && progress < 100) {
                progress += 100 / (duration * 10); // 每100ms更新一次
                progressBar.style.width = progress + '%';
                
                const currentSeconds = Math.floor((progress / 100) * duration);
                timeDisplay.textContent = `0:${currentSeconds.toString().padStart(2, '0')} / 0:${duration.toString().padStart(2, '0')}`;
                
                setTimeout(updateProgress, 100);
            } else if (progress >= 100) {
                isPlaying = false;
                playBtn.innerHTML = '<i class="fas fa-play"></i>';
                progress = 0;
                progressBar.style.width = '0%';
                timeDisplay.textContent = '0:00 / 0:03';
            }
        };
        
        playBtn.onclick = () => {
            isPlaying = !isPlaying;
            if (isPlaying) {
                playBtn.innerHTML = '<i class="fas fa-pause"></i>';
                updateProgress();
            } else {
                playBtn.innerHTML = '<i class="fas fa-play"></i>';
            }
        };
    }
    
    togglePlayPause() {
        // This is handled in simulateAudioPlayback
    }
    
    saveMeaning() {
        const newMeaning = document.getElementById('meaning-text').value;
        const soundTitle = document.getElementById('sound-title').textContent;
        
        // 保存新的含义
        for (let key in this.soundLibrary) {
            if (this.soundLibrary[key].title === soundTitle) {
                this.soundLibrary[key].description = newMeaning;
                break;
            }
        }
        
        // 更新声音库显示
        this.updateSoundLibraryDisplay();
        
        // 显示保存成功提示
        this.showToast('含义已保存');
        
        // 关闭模态框
        this.closeModal(document.getElementById('sound-player-modal'));
    }
    
    updateSoundLibraryDisplay() {
        for (let key in this.soundLibrary) {
            const sound = this.soundLibrary[key];
            const card = document.querySelector(`[data-sound="${key}"]`);
            if (card) {
                const descriptionElement = card.closest('.sound-card').querySelector('p');
                if (descriptionElement) {
                    descriptionElement.textContent = sound.description;
                }
            }
        }
    }
    
    submitTranslation(button) {
        const translationItem = button.closest('.translation-item');
        const meaningInput = translationItem.querySelector('.meaning-input');
        const meaning = meaningInput.value.trim();
        
        if (meaning) {
            // 添加积分
            this.userProfile.points += 5;
            this.userProfile.contributions += 1;
            this.updateUserProfile();
            
            // 移除已翻译的项目
            translationItem.remove();
            
            // 显示成功提示
            this.showToast('翻译提交成功！获得5积分');
            
            // 更新协作翻译列表
            this.updateCollaborationList();
        } else {
            this.showToast('请输入翻译内容');
        }
    }
    
    shareRecognitionResult() {
        const type = document.getElementById('recognition-type').textContent;
        const confidence = document.getElementById('recognition-confidence').textContent;
        const meaning = document.getElementById('recognition-meaning').textContent;
        
        // 创建新的社区帖子
        const newPost = {
            id: this.communityPosts.length + 1,
            username: this.userProfile.username,
            avatar: '🦜',
            time: '刚刚',
            content: `刚刚识别了一个${type}，置信度${confidence}，含义是"${meaning}"`,
            audioUrl: this.generateMockAudioUrl('recognition'),
            tags: [this.getCategoryFromType(type)],
            likes: 0
        };
        
        this.communityPosts.unshift(newPost);
        this.updateCommunityPosts();
        
        // 关闭识别结果模态框
        this.closeModal(document.getElementById('recognition-modal'));
        
        // 显示成功提示
        this.showToast('已分享到社区');
        
        // 切换到社区页面
        this.navigateToPage('community');
    }
    
    getCategoryFromType(type) {
        const categoryMap = {
            '问候叫声': '问候',
            '求食叫声': '求食',
            '警报叫声': '警告',
            '玩耍叫声': '玩耍'
        };
        return categoryMap[type] || '其他';
    }
    
    correctRecognitionResult() {
        const newMeaning = prompt('请输入正确的含义：');
        if (newMeaning) {
            document.getElementById('recognition-meaning').textContent = newMeaning;
            this.showToast('含义已更新');
        }
    }
    
    toggleLike(button) {
        const isLiked = button.classList.contains('liked');
        const likeCount = button.querySelector('span');
        let count = parseInt(likeCount.textContent);
        
        if (isLiked) {
            button.classList.remove('liked');
            button.querySelector('i').className = 'far fa-heart';
            likeCount.textContent = count - 1;
        } else {
            button.classList.add('liked');
            button.querySelector('i').className = 'fas fa-heart';
            likeCount.textContent = count + 1;
        }
    }
    
    updateCommunityPosts() {
        const postList = document.getElementById('community-posts');
        postList.innerHTML = '';
        
        this.communityPosts.forEach(post => {
            const postCard = document.createElement('div');
            postCard.className = 'post-card';
            postCard.innerHTML = `
                <div class="post-header">
                    <div class="user-info">
                        <div class="avatar">${post.avatar}</div>
                        <div class="user-details">
                            <span class="username">${post.username}</span>
                            <span class="post-time">${post.time}</span>
                        </div>
                    </div>
                    <button class="like-btn ${post.likes > 0 ? 'liked' : ''}">
                        <i class="${post.likes > 0 ? 'fas' : 'far'} fa-heart"></i>
                        <span>${post.likes}</span>
                    </button>
                </div>
                <div class="post-content">
                    <p>${post.content}</p>
                    <div class="audio-player">
                        <button class="play-btn"><i class="fas fa-play"></i></button>
                        <div class="waveform"></div>
                        <span class="duration">0:03</span>
                    </div>
                </div>
                <div class="post-tags">
                    ${post.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                </div>
            `;
            postList.appendChild(postCard);
        });
        
        // 重新绑定点赞按钮事件
        postList.querySelectorAll('.like-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.toggleLike(e.currentTarget);
            });
        });
    }
    
    updateCollaborationList() {
        // 如果没有待翻译的声音，显示提示
        const translationList = document.getElementById('untranslated-sounds');
        if (translationList.children.length === 0) {
            translationList.innerHTML = '<p style="text-align: center; color: #666;">暂无待翻译的声音</p>';
        }
    }
    
    updateUserProfile() {
        document.querySelector('.stat-number').textContent = this.userProfile.contributions;
        document.querySelectorAll('.stat-number')[1].textContent = this.userProfile.points;
    }
    
    loadUserData() {
        // 从本地存储加载用户数据
        const savedProfile = localStorage.getItem('birdsayUserProfile');
        if (savedProfile) {
            this.userProfile = JSON.parse(savedProfile);
        }
        
        // 加载识别历史
        const savedHistory = localStorage.getItem('birdsayRecognitionHistory');
        if (savedHistory) {
            this.recognitionHistory = JSON.parse(savedHistory);
            this.updateRecentList();
        }
    }
    
    saveUserData() {
        // 保存用户数据到本地存储
        localStorage.setItem('birdsayUserProfile', JSON.stringify(this.userProfile));
        localStorage.setItem('birdsayRecognitionHistory', JSON.stringify(this.recognitionHistory));
    }
    
    showToast(message) {
        // 创建toast提示
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 12px 24px;
            border-radius: 25px;
            z-index: 2000;
            font-size: 14px;
        `;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.remove();
        }, 3000);
    }
    
    generateMockAudioUrl(type) {
        // 生成模拟音频URL（实际项目中应该是真实的音频文件）
        return `data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT`;
    }
    
    updateUI() {
        this.updateCommunityPosts();
        this.updateUserProfile();
        this.updateCollaborationList();
    }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    const app = new BirdSayApp();
    
    // 添加一些初始识别历史
    app.recognitionHistory = [
        { type: '警报叫声', confidence: 85, time: '2分钟前' },
        { type: '问候声', confidence: 92, time: '15分钟前' }
    ];
    app.updateRecentList();
    
    // 保存数据
    window.addEventListener('beforeunload', () => {
        app.saveUserData();
    });
});

// 添加键盘快捷键支持
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        // 关闭所有打开的模态框
        document.querySelectorAll('.modal.show').forEach(modal => {
            modal.classList.remove('show');
        });
    }
});

// 添加触摸设备支持
if ('ontouchstart' in window) {
    document.body.classList.add('touch-device');
}