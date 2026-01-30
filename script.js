// بيانات أزواج العملات
        const currencyPairs = [
            // Major Pairs
            { symbol: "EUR/USD", name: "يورو / دولار أمريكي", category: "major" },
            { symbol: "USD/JPY", name: "دولار أمريكي / ين ياباني", category: "major" },
            { symbol: "GBP/USD", name: "جنيه إسترليني / دولار أمريكي", category: "major" },
            { symbol: "USD/CHF", name: "دولار أمريكي / فرنك سويسري", category: "major" },
            { symbol: "USD/CAD", name: "دولار أمريكي / دولار كندي", category: "major" },
            { symbol: "AUD/USD", name: "دولار أسترالي / دولار أمريكي", category: "major" },
            { symbol: "NZD/USD", name: "دولار نيوزيلندي / دولار أمريكي", category: "major" },
            
            // Crosses
            { symbol: "EUR/GBP", name: "يورو / جنيه إسترليني", category: "crosses" },
            { symbol: "EUR/JPY", name: "يورو / ين ياباني", category: "crosses" },
            { symbol: "EUR/CHF", name: "يورو / فرنك سويسري", category: "crosses" },
            { symbol: "EUR/AUD", name: "يورو / دولار أسترالي", category: "crosses" },
            { symbol: "EUR/CAD", name: "يورو / دولار كندي", category: "crosses" },
            { symbol: "EUR/NZD", name: "يورو / دولار نيوزيلندي", category: "crosses" },
            { symbol: "GBP/JPY", name: "جنيه إسترليني / ين ياباني", category: "crosses" },
            { symbol: "GBP/CHF", name: "جنيه إسترليني / فرنك سويسري", category: "crosses" },
            { symbol: "GBP/AUD", name: "جنيه إسترليني / دولار أسترالي", category: "crosses" },
            { symbol: "GBP/CAD", name: "جنيه إسترليني / دولار كندي", category: "crosses" },
            { symbol: "GBP/NZD", name: "جنيه إسترليني / دولار نيوزيلندي", category: "crosses" },
            { symbol: "JPY/CHF", name: "ين ياباني / فرنك سويسري", category: "crosses" },
            { symbol: "AUD/JPY", name: "دولار أسترالي / ين ياباني", category: "crosses" },
            { symbol: "CAD/JPY", name: "دولار كندي / ين ياباني", category: "crosses" },
            { symbol: "NZD/JPY", name: "دولار نيوزيلندي / ين ياباني", category: "crosses" },
            { symbol: "CHF/JPY", name: "فرنك سويسري / ين ياباني", category: "crosses" },
            { symbol: "AUD/CAD", name: "دولار أسترالي / دولار كندي", category: "crosses" },
            { symbol: "AUD/CHF", name: "دولار أسترالي / فرنك سويسري", category: "crosses" },
            { symbol: "AUD/NZD", name: "دولار أسترالي / دولار نيوزيلندي", category: "crosses" },
            { symbol: "CAD/CHF", name: "دولار كندي / فرنك سويسري", category: "crosses" },
            { symbol: "NZD/CHF", name: "دولار نيوزيلندي / فرنك سويسري", category: "crosses" },
            { symbol: "NZD/CAD", name: "دولار نيوزيلندي / دولار كندي", category: "crosses" }
        ];

        // تصنيفات الأزواج
        const categories = {
            major: "الأزواج الرئيسية",
            crosses: "أزواج العبور"
        };

        // عناصر DOM
        const apiKeyInput = document.getElementById('api-key-input');
        const saveApiKeyBtn = document.getElementById('save-api-key');
        const pairSearch = document.getElementById('pair-search');
        const pairsList = document.getElementById('pairs-list');
        const selectedSymbol = document.getElementById('selected-symbol');
        const selectedName = document.getElementById('selected-name');
        const intervalSelect = document.getElementById('interval-select');
        const outputSizeInput = document.getElementById('output-size');
        const fetchDataBtn = document.getElementById('fetch-data');
        const copyDataBtn = document.getElementById('copy-data');
        const clearDataBtn = document.getElementById('clear-data');
        const statusMessage = document.getElementById('status-message');
        const dataOutput = document.getElementById('data-output');
        const loader = document.getElementById('loader');
        const candleCount = document.getElementById('candle-count');
        const lastUpdate = document.getElementById('last-update');
        const totalPairs = document.getElementById('total-pairs');
        const exportDataLink = document.getElementById('export-data');

        // حالة التطبيق
        let currentApiKey = '';
        let currentPair = currencyPairs[0];
        let fetchedData = null;

        // تهيئة التطبيق
        function initApp() {
            // تحميل API Key من localStorage
            const savedApiKey = localStorage.getItem('gemini_api_key');
            if (savedApiKey) {
                apiKeyInput.value = savedApiKey;
                currentApiKey = savedApiKey;
                showStatus('تم تحميل مفتاح API المحفوظ', 'success');
            } else {
                showStatus('أدخل مفتاح API الخاص بك من Twelvedata', 'info');
            }

            // تحديث عدد الأزواج
            totalPairs.textContent = `${currencyPairs.length} زوج`;

            // إنشاء قائمة الأزواج
            renderPairsList();

            // اختيار الزوج الأول افتراضيًا
            selectPair(currentPair);

            // إضافة أحداث
            setupEventListeners();
        }

        // عرض قائمة الأزواج
        function renderPairsList(filter = '') {
            pairsList.innerHTML = '';
            
            // تصفية الأزواج
            const filteredPairs = currencyPairs.filter(pair => 
                pair.symbol.toLowerCase().includes(filter.toLowerCase()) || 
                pair.name.toLowerCase().includes(filter.toLowerCase())
            );
            
            // تجميع حسب التصنيف
            const groupedPairs = {};
            filteredPairs.forEach(pair => {
                if (!groupedPairs[pair.category]) {
                    groupedPairs[pair.category] = [];
                }
                groupedPairs[pair.category].push(pair);
            });
            
            // عرض الأزواج المجمعة
            Object.keys(groupedPairs).forEach(category => {
                const categoryDiv = document.createElement('div');
                categoryDiv.className = 'pair-category';
                
                const categoryTitle = document.createElement('div');
                categoryTitle.className = 'category-title';
                categoryTitle.innerHTML = `<i class="fas fa-${category === 'major' ? 'star' : 'exchange-alt'}"></i> ${categories[category]}`;
                
                categoryDiv.appendChild(categoryTitle);
                
                groupedPairs[category].forEach(pair => {
                    const pairItem = document.createElement('div');
                    pairItem.className = `pair-item ${currentPair.symbol === pair.symbol ? 'active' : ''}`;
                    pairItem.dataset.symbol = pair.symbol;
                    
                    pairItem.innerHTML = `
                        <div>
                            <div class="pair-symbol">${pair.symbol}</div>
                            <div class="pair-name">${pair.name}</div>
                        </div>
                        <div class="pair-select">
                            <i class="fas fa-mouse-pointer"></i>
                        </div>
                    `;
                    
                    pairItem.addEventListener('click', () => selectPair(pair));
                    categoryDiv.appendChild(pairItem);
                });
                
                pairsList.appendChild(categoryDiv);
            });
            
            // إذا لم توجد نتائج
            if (filteredPairs.length === 0) {
                pairsList.innerHTML = '<div style="text-align: center; padding: 30px; color: #94a3b8;"><i class="fas fa-search"></i> لم يتم العثور على أزواج مطابقة</div>';
            }
        }

        // اختيار زوج عملات
        function selectPair(pair) {
            currentPair = pair;
            selectedSymbol.textContent = pair.symbol;
            selectedName.textContent = pair.name;
            
            // تحديث النشاط في القائمة
            document.querySelectorAll('.pair-item').forEach(item => {
                if (item.dataset.symbol === pair.symbol) {
                    item.classList.add('active');
                } else {
                    item.classList.remove('active');
                }
            });
            
            showStatus(`تم اختيار ${pair.symbol} - ${pair.name}`, 'info');
        }

        // إعداد مستمعي الأحداث
        function setupEventListeners() {
            // حفظ API Key
            saveApiKeyBtn.addEventListener('click', saveApiKey);
            apiKeyInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') saveApiKey();
            });

            // البحث في الأزواج
            pairSearch.addEventListener('input', (e) => {
                renderPairsList(e.target.value);
            });

            // جلب البيانات
            fetchDataBtn.addEventListener('click', fetchData);

            // نسخ البيانات
            copyDataBtn.addEventListener('click', copyData);

            // مسح البيانات
            clearDataBtn.addEventListener('click', clearData);

            // تصدير البيانات
            exportDataLink.addEventListener('click', exportData);
        }

        // حفظ API Key
        function saveApiKey() {
            const apiKey = apiKeyInput.value.trim();
            
            if (!apiKey) {
                showStatus('يرجى إدخال مفتاح API', 'error');
                return;
            }
            
            localStorage.setItem('gemini_api_key', apiKey);
            currentApiKey = apiKey;
            
            // إظهار إشعار النجاح
            showStatus('تم حفظ مفتاح API بنجاح', 'success');
            
            // تغيير نوع الحقل إلى كلمة مرور
            apiKeyInput.type = 'password';
            
            // تغيير زر الحفظ مؤقتًا
            const originalText = saveApiKeyBtn.innerHTML;
            saveApiKeyBtn.innerHTML = '<i class="fas fa-check"></i> تم الحفظ';
            saveApiKeyBtn.style.background = 'linear-gradient(135deg, var(--success), #34d399)';
            
            setTimeout(() => {
                saveApiKeyBtn.innerHTML = originalText;
                saveApiKeyBtn.style.background = '';
            }, 2000);
        }

        // جلب البيانات من API
        async function fetchData() {
            // التحقق من وجود API Key
            if (!currentApiKey) {
                showStatus('يرجى إدخال وحفظ مفتاح API أولاً', 'error');
                return;
            }

            // التحقق من صحة عدد الشموع
            const outputSize = parseInt(outputSizeInput.value);
            if (outputSize < 10 || outputSize > 5000) {
                showStatus('عدد الشموع يجب أن يكون بين 10 و 5000', 'error');
                return;
            }

            // إظهار حالة التحميل
            showStatus('جاري جلب البيانات...', 'info');
            loader.style.display = 'flex';
            fetchDataBtn.disabled = true;
            copyDataBtn.disabled = true;

            try {
                const symbol = currentPair.symbol;
                const interval = intervalSelect.value;
                const url = `https://api.twelvedata.com/time_series?symbol=${symbol}&interval=${interval}&outputsize=${outputSize}&apikey=${currentApiKey}`;

                const response = await fetch(url);
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(`خطأ في الاستجابة: ${response.status}`);
                }

                if (data.code === 400 || data.status === 'error') {
                    throw new Error(data.message || 'حدث خطأ في API');
                }

                if (data.values && Array.isArray(data.values) && data.values.length > 0) {
                    // معالجة البيانات
                    processFetchedData(data, symbol, interval);
                } else {
                    throw new Error('لم يتم العثور على بيانات لهذا الزوج');
                }

            } catch (error) {
                showStatus(`خطأ: ${error.message}`, 'error');
                dataOutput.textContent = JSON.stringify({ error: error.message }, null, 2);
                candleCount.textContent = '0 شمعة';
            } finally {
                loader.style.display = 'none';
                fetchDataBtn.disabled = false;
            }
        }

        // معالجة البيانات المسترجعة
        function processFetchedData(data, symbol, interval) {
            const values = data.values;
            
            // إنشاء كائن البيانات المنظم
            fetchedData = {
                meta: {
                    symbol: symbol,
                    interval: interval,
                    currency_base: symbol.split('/')[0],
                    currency_quote: symbol.split('/')[1],
                    timezone: document.getElementById('timezone').value,
                    count: values.length,
                    retrieved_at: new Date().toISOString()
                },
                candles: values.map((candle, index) => ({
                    index: index + 1,
                    datetime: candle.datetime,
                    open: parseFloat(candle.open).toFixed(5),
                    high: parseFloat(candle.high).toFixed(5),
                    low: parseFloat(candle.low).toFixed(5),
                    close: parseFloat(candle.close).toFixed(5),
                    volume: candle.volume ? parseInt(candle.volume) : null
                }))
            };

            // عرض البيانات
            const formattedData = JSON.stringify(fetchedData, null, 2);
            dataOutput.textContent = formattedData;
            
            // تحديث المعلومات
            candleCount.textContent = `${values.length} شمعة`;
            lastUpdate.textContent = `آخر تحديث: ${new Date().toLocaleTimeString('ar-SA')}`;
            
            // تمكين زر النسخ
            copyDataBtn.disabled = false;
            
            // إظهار رسالة النجاح
            showStatus(`تم جلب ${values.length} شمعة لـ ${symbol} بنجاح`, 'success');
            
            // حفظ آخر زوج تم استعلامه
            localStorage.setItem('last_pair', symbol);
        }

        // نسخ البيانات
        function copyData() {
            if (!fetchedData) {
                showStatus('لا توجد بيانات لنسخها', 'error');
                return;
            }

            const textToCopy = dataOutput.textContent;
            
            navigator.clipboard.writeText(textToCopy).then(() => {
                showStatus('تم نسخ البيانات إلى الحافظة بنجاح', 'success');
                
                // تغيير زر النسخ مؤقتًا
                const originalText = copyDataBtn.innerHTML;
                copyDataBtn.innerHTML = '<i class="fas fa-check"></i> تم النسخ';
                copyDataBtn.style.background = 'linear-gradient(135deg, var(--success), #34d399)';
                
                setTimeout(() => {
                    copyDataBtn.innerHTML = originalText;
                    copyDataBtn.style.background = '';
                }, 2000);
            }).catch(err => {
                console.error('فشل النسخ:', err);
                showStatus('فشل نسخ البيانات، يرجى المحاولة يدويًا', 'error');
            });
        }

        const initialData = {
            note: "البيانات ستظهر هنا بعد جلبها بنجاح",
            instructions: "1. أدخل مفتاح API في الأعلى واحفظه\n2. اختر زوج عملات من القائمة اليسرى\n3. اضبط الإعدادات كما تريد\n4. اضغط على 'جلب البيانات'"
        };

        // مسح البيانات
        function clearData() {
            dataOutput.textContent = JSON.stringify(initialData, null, 2);
            candleCount.textContent = '0 شمعة';
            lastUpdate.textContent = '';
            fetchedData = null;
            copyDataBtn.disabled = true;
            showStatus('تم مسح البيانات بنجاح', 'info');
        }

        // تصدير البيانات
        function exportData(e) {
            e.preventDefault();
            
            if (!fetchedData) {
                showStatus('لا توجد بيانات لتصديرها', 'error');
                return;
            }

            const dataStr = JSON.stringify(fetchedData, null, 2);
            const dataBlob = new Blob([dataStr], { type: 'application/json' });
            const url = URL.createObjectURL(dataBlob);
            
            const link = document.createElement('a');
            link.href = url;
            link.download = `gemini_${currentPair.symbol}_${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            showStatus('تم تصدير البيانات كملف JSON', 'success');
        }

        // عرض رسائل الحالة
        function showStatus(message, type = 'info') {
            statusMessage.textContent = message;
            statusMessage.className = `status-message status-${type} fade-in`;
            
            // إضافة الأيقونة المناسبة
            let icon = 'info-circle';
            if (type === 'success') icon = 'check-circle';
            if (type === 'error') icon = 'exclamation-circle';
            if (type === 'warning') icon = 'exclamation-triangle';
            
            statusMessage.innerHTML = `<i class="fas fa-${icon}"></i> <span>${message}</span>`;
        }

        // بدء التطبيق
        document.addEventListener('DOMContentLoaded', initApp);