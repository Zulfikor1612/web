// Основные переменные и состояние
let currentData = null;
let mainChart = null;
let pieChart = null;
let dataPoints = [];
let nextId = 1;

// Данные по умолчанию
const defaultData = {
    labels: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь'],
    values: [65, 59, 80, 81, 56, 55],
    categories: [
        { label: 'Продажи', value: 30, color: '#3B82F6' },
        { label: 'Маркетинг', value: 25, color: '#8B5CF6' },
        { label: 'Разработка', value: 20, color: '#10B981' },
        { label: 'Поддержка', value: 15, color: '#F59E0B' },
        { label: 'Финансы', value: 10, color: '#EF4444' }
    ]
};

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    console.log('Документ загружен, инициализируем приложение...');
    initializeApp();
});

// Основная функция инициализации
function initializeApp() {
    console.log('Инициализация приложения...');
    loadData();
    setupEventListeners();
    createCharts();
    updateStatistics();
    showMessage('Дашборд готов! Нажмите "Добавить данные" для ввода.', 'success');
}

// Загрузка данных
function loadData() {
    console.log('Загрузка данных...');
    // Попытка загрузить данные из localStorage
    const savedData = localStorage.getItem('dashboardData');
    
    if (savedData) {
        try {
            const parsed = JSON.parse(savedData);
            console.log('Найдены сохраненные данные:', parsed);
            if (parsed.dataPoints) {
                dataPoints = parsed.dataPoints;
                nextId = parsed.nextId || dataPoints.length + 1;
                updateDataFromPoints();
                showMessage('Данные загружены из локального хранилища', 'success');
            } else {
                useDefaultData();
            }
        } catch (error) {
            console.error('Ошибка загрузки данных:', error);
            useDefaultData();
        }
    } else {
        useDefaultData();
    }
}

// Использование данных по умолчанию
function useDefaultData() {
    console.log('Используем данные по умолчанию');
    currentData = defaultData;
    createCharts();
    showMessage('Используются демонстрационные данные', 'info');
}

// Создание графиков
function createCharts() {
    console.log('Создание графиков...');
    if (!currentData) {
        console.error('Нет данных для создания графиков');
        return;
    }
    
    // Уничтожаем старые графики
    if (mainChart) {
        mainChart.destroy();
        console.log('Старый основной график уничтожен');
    }
    if (pieChart) {
        pieChart.destroy();
        console.log('Старая круговая диаграмма уничтожена');
    }
    
    // Создаем основной график
    const mainCtx = document.getElementById('main-chart');
    if (!mainCtx) {
        console.error('Не найден элемент main-chart');
        return;
    }
    
    const chartType = document.getElementById('chart-type').value;
    console.log('Тип графика:', chartType);
    
    // Определяем конфигурацию в зависимости от типа графика
    let chartConfig = {
        type: chartType === 'horizontalBar' ? 'bar' : chartType,
        data: {
            labels: currentData.labels,
            datasets: currentData.datasets || [{
                label: 'Значения',
                data: currentData.values,
                backgroundColor: getBackgroundColor(chartType),
                borderColor: '#667eea',
                borderWidth: 2,
                tension: 0.4,
                fill: chartType === 'line' || chartType === 'area'
            }]
        },
        options: getChartOptions(chartType)
    };
    
    if (chartType === 'horizontalBar') {
        chartConfig.options.indexAxis = 'y';
    }
    
    try {
        mainChart = new Chart(mainCtx.getContext('2d'), chartConfig);
        console.log('Основной график создан');
    } catch (error) {
        console.error('Ошибка создания основного графика:', error);
    }
    
    // Создаем круговую диаграмму
    const pieCtx = document.getElementById('pie-chart');
    if (!pieCtx) {
        console.error('Не найден элемент pie-chart');
        return;
    }
    
    try {
        pieChart = new Chart(pieCtx.getContext('2d'), {
            type: 'pie',
            data: {
                labels: currentData.categories.map(cat => cat.label),
                datasets: [{
                    data: currentData.categories.map(cat => cat.value),
                    backgroundColor: currentData.categories.map(cat => cat.color),
                    borderWidth: 1,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right',
                    }
                }
            }
        });
        console.log('Круговая диаграмма создана');
    } catch (error) {
        console.error('Ошибка создания круговой диаграммы:', error);
    }
    
    updateChartInfo();
}

// Получение настроек графика
function getChartOptions(chartType) {
    const baseOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top',
            },
            tooltip: {
                mode: 'index',
                intersect: false
            }
        }
    };
    
    if (chartType !== 'pie' && chartType !== 'doughnut' && 
        chartType !== 'radar' && chartType !== 'polarArea') {
        baseOptions.scales = {
            y: {
                beginAtZero: true,
                grid: {
                    color: 'rgba(0, 0, 0, 0.05)'
                }
            },
            x: {
                grid: {
                    color: 'rgba(0, 0, 0, 0.05)'
                }
            }
        };
    }
    
    return baseOptions;
}

// Получение цвета фона в зависимости от типа графика
function getBackgroundColor(chartType) {
    switch(chartType) {
        case 'bar':
        case 'horizontalBar':
            return 'rgba(102, 126, 234, 0.5)';
        case 'line':
        case 'area':
            return 'rgba(102, 126, 234, 0.1)';
        case 'radar':
        case 'polarArea':
            return [
                'rgba(255, 99, 132, 0.5)',
                'rgba(54, 162, 235, 0.5)',
                'rgba(255, 206, 86, 0.5)',
                'rgba(75, 192, 192, 0.5)',
                'rgba(153, 102, 255, 0.5)',
                'rgba(255, 159, 64, 0.5)'
            ];
        case 'scatter':
        case 'bubble':
            return 'rgba(102, 126, 234, 0.7)';
        default:
            return 'rgba(102, 126, 234, 0.5)';
    }
}

// Обновление статистики
function updateStatistics() {
    console.log('Обновление статистики...');
    
    if (!currentData) {
        console.log('Нет данных для статистики');
        return;
    }
    
    let values = [];
    if (currentData.datasets && currentData.datasets.length > 0) {
        // Берем данные из первого датасета
        values = currentData.datasets[0].data;
    } else if (currentData.values) {
        values = currentData.values;
    }
    
    if (values.length === 0) {
        console.log('Нет числовых данных для статистики');
        document.getElementById('avg-value').textContent = '0';
        document.getElementById('max-value').textContent = '0';
        document.getElementById('min-value').textContent = '0';
        document.getElementById('total-count').textContent = '0';
        return;
    }
    
    const sum = values.reduce((a, b) => a + b, 0);
    const avg = sum / values.length;
    
    document.getElementById('avg-value').textContent = avg.toFixed(2);
    document.getElementById('max-value').textContent = Math.max(...values);
    document.getElementById('min-value').textContent = Math.min(...values);
    document.getElementById('total-count').textContent = values.length;
    
    console.log('Статистика обновлена:', { avg, max: Math.max(...values), min: Math.min(...values), count: values.length });
}

// Обновление информации о графике
function updateChartInfo() {
    const chartType = document.getElementById('chart-type').value;
    
    const typeNames = {
        'line': 'Линейный',
        'bar': 'Столбчатый',
        'horizontalBar': 'Горизонтальный',
        'pie': 'Круговой',
        'doughnut': 'Кольцевой',
        'radar': 'Радарный',
        'polarArea': 'Полярный',
        'scatter': 'Точечный',
        'bubble': 'Пузырьковый',
        'area': 'Площадной'
    };
    
    const dataCount = currentData.datasets ? 
        currentData.datasets.reduce((total, ds) => total + ds.data.length, 0) : 
        currentData.values.length;
    
    const info = `Тип: ${typeNames[chartType] || chartType} | Данных: ${dataCount} записей`;
    document.getElementById('chart-info').textContent = info;
}

// Настройка обработчиков событий
function setupEventListeners() {
    console.log('Настройка обработчиков событий...');
    
    // Кнопка обновления графика
    document.getElementById('update-btn').addEventListener('click', function() {
        console.log('Кнопка "Обновить" нажата');
        createCharts();
        updateStatistics();
        showMessage('График обновлен', 'success');
    });
    
    // Кнопка добавления данных
    document.getElementById('add-data-btn').addEventListener('click', function() {
        console.log('Кнопка "Добавить данные" нажата');
        openDataModal();
    });
    
    // Кнопка удаления всех данных
    document.getElementById('delete-all-btn').addEventListener('click', function() {
        console.log('Кнопка "Удалить все данные" нажата');
        openDeleteModal();
    });
    
    // Изменение типа графика
    document.getElementById('chart-type').addEventListener('change', function() {
        console.log('Изменен тип графика:', this.value);
        createCharts();
    });
    
    // Изменение фильтра
    document.getElementById('data-filter').addEventListener('change', function() {
        console.log('Изменен фильтр:', this.value);
        filterData(this.value);
    });
    
    // Кнопка случайных данных
    document.getElementById('random-data-btn').addEventListener('click', function() {
        console.log('Кнопка "Случайные данные" нажата');
        generateRandomData();
    });
    
    // Кнопка примера данных
    document.getElementById('load-sample-btn').addEventListener('click', function() {
        console.log('Кнопка "Пример данных" нажата');
        loadSampleData();
    });
    
    // Кнопка экспорта
    document.getElementById('export-btn').addEventListener('click', function() {
        console.log('Кнопка "Экспорт данных" нажата');
        exportData();
    });
    
    // Загрузка файла
    document.getElementById('data-upload').addEventListener('change', function(e) {
        console.log('Выбран файл для загрузки');
        if (e.target.files[0]) {
            handleFileUpload(e.target.files[0]);
        }
    });
    
    // Настройка модальных окон
    setupModalHandlers();
    
    console.log('Все обработчики настроены');
}

// Настройка модальных окон
function setupModalHandlers() {
    console.log('Настройка модальных окон...');
    
    const dataModal = document.getElementById('data-modal');
    const deleteModal = document.getElementById('delete-modal');
    const dataForm = document.getElementById('data-form');
    const closeButtons = document.querySelectorAll('.modal-close');
    const confirmDeleteBtn = document.getElementById('confirm-delete');
    
    if (!dataModal || !deleteModal || !dataForm) {
        console.error('Не найдены элементы модальных окон');
        return;
    }
    
    // Открытие модального окна добавления данных
    window.openDataModal = function() {
        console.log('Открытие модального окна добавления данных');
        dataModal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        document.getElementById('data-label').focus();
    };
    
    // Открытие модального окна удаления
    window.openDeleteModal = function() {
        console.log('Открытие модального окна удаления');
        document.getElementById('delete-count').textContent = dataPoints.length;
        deleteModal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    };
    
    // Закрытие модальных окон
    closeButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            console.log('Закрытие модального окна');
            dataModal.style.display = 'none';
            deleteModal.style.display = 'none';
            document.body.style.overflow = 'auto';
            dataForm.reset();
        });
    });
    
    // Закрытие при клике вне окна
    [dataModal, deleteModal].forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                console.log('Закрытие при клике вне окна');
                modal.style.display = 'none';
                document.body.style.overflow = 'auto';
                dataForm.reset();
            }
        });
    });
    
    // Обработка формы добавления данных
    dataForm.addEventListener('submit', function(e) {
        e.preventDefault();
        console.log('Отправка формы добавления данных');
        
        const label = document.getElementById('data-label').value.trim();
        const valueInput = document.getElementById('data-value').value.trim();
        const category = document.getElementById('data-category').value;
        const color = document.getElementById('data-color').value;
        
        // Валидация
        if (!label) {
            showMessage('Введите название данных', 'error');
            document.getElementById('data-label').focus();
            return;
        }
        
        if (!valueInput) {
            showMessage('Введите числовое значение', 'error');
            document.getElementById('data-value').focus();
            return;
        }
        
        const value = parseFloat(valueInput);
        if (isNaN(value)) {
            showMessage('Значение должно быть числом', 'error');
            document.getElementById('data-value').focus();
            return;
        }
        
        // Добавляем данные
        const newPoint = {
            id: nextId++,
            label: label,
            value: value,
            category: category,
            color: color,
            timestamp: new Date().toISOString()
        };
        
        console.log('Добавлена новая точка данных:', newPoint);
        dataPoints.push(newPoint);
        saveData();
        updateDataFromPoints();
        
        dataModal.style.display = 'none';
        document.body.style.overflow = 'auto';
        dataForm.reset();
        
        showMessage(`Данные "${label}" успешно добавлены!`, 'success');
    });
    
    // Подтверждение удаления
    confirmDeleteBtn.addEventListener('click', function() {
        console.log('Подтверждение удаления всех данных');
        deleteAllData();
        deleteModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    });
    
    console.log('Модальные окна настроены');
}

// Сохранение данных
function saveData() {
    const dataToSave = {
        dataPoints: dataPoints,
        nextId: nextId
    };
    localStorage.setItem('dashboardData', JSON.stringify(dataToSave));
    console.log('Данные сохранены в localStorage');
}

// Обновление данных из точек
function updateDataFromPoints() {
    console.log('Обновление данных из точек...', dataPoints.length);
    
    if (dataPoints.length === 0) {
        console.log('Нет точек данных, используем данные по умолчанию');
        useDefaultData();
        return;
    }
    
    // Группируем по меткам (последние 12 уникальных)
    const allLabels = [...new Set(dataPoints.map(p => p.label))];
    const labels = allLabels.slice(-12);
    
    // Создаем датасеты по категориям
    const categories = [...new Set(dataPoints.map(p => p.category))];
    const categoryNames = {
        'sales': 'Продажи',
        'marketing': 'Маркетинг',
        'development': 'Разработка',
        'support': 'Поддержка',
        'finance': 'Финансы',
        'hr': 'HR',
        'operations': 'Операции',
        'production': 'Производство',
        'logistics': 'Логистика',
        'it': 'IT',
        'research': 'Исследования',
        'quality': 'Качество'
    };
    
    const datasets = categories.map(category => {
        const categoryData = dataPoints.filter(p => p.category === category);
        
        return {
            label: categoryNames[category] || category,
            data: labels.map(label => {
                const point = categoryData.find(p => p.label === label);
                return point ? point.value : 0;
            }),
            backgroundColor: categoryData[0]?.color || getRandomColor(),
            borderColor: adjustColor(categoryData[0]?.color || getRandomColor(), -20),
            borderWidth: 2,
            tension: 0.4
        };
    }).filter(ds => ds.data.some(val => val > 0));
    
    // Рассчитываем распределение для круговой диаграммы
    const categoryTotals = {};
    dataPoints.forEach(point => {
        const catName = categoryNames[point.category] || point.category;
        categoryTotals[catName] = (categoryTotals[catName] || 0) + point.value;
    });
    
    const total = Object.values(categoryTotals).reduce((a, b) => a + b, 0);
    const categoriesData = Object.entries(categoryTotals).map(([name, value], index) => ({
        label: name,
        value: Math.round((value / total) * 100),
        color: getColorForCategory(name, index)
    }));
    
    currentData = {
        labels: labels,
        datasets: datasets,
        categories: categoriesData
    };
    
    console.log('Данные обновлены:', currentData);
    createCharts();
    updateStatistics();
}

// Удаление всех данных
function deleteAllData() {
    console.log('Удаление всех данных');
    dataPoints = [];
    nextId = 1;
    localStorage.removeItem('dashboardData');
    useDefaultData();
    showMessage('Все данные удалены', 'info');
}

// Генерация случайных данных
function generateRandomData() {
    console.log('Генерация случайных данных...');
    
    const months = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];
    const categories = ['sales', 'marketing', 'development', 'support', 'finance', 'operations'];
    const colors = ['#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444', '#06b6d4'];
    
    // Добавляем 5 случайных точек
    for (let i = 0; i < 5; i++) {
        const month = months[Math.floor(Math.random() * months.length)];
        const year = 2023 + Math.floor(Math.random() * 2);
        const category = categories[Math.floor(Math.random() * categories.length)];
        const color = colors[Math.floor(Math.random() * colors.length)];
        
        const newPoint = {
            id: nextId++,
            label: `${month} ${year}`,
            value: Math.floor(Math.random() * 900) + 100,
            category: category,
            color: color,
            timestamp: new Date().toISOString()
        };
        
        dataPoints.push(newPoint);
    }
    
    saveData();
    updateDataFromPoints();
    showMessage('Добавлено 5 случайных точек данных', 'success');
}

// Загрузка примера данных
function loadSampleData() {
    console.log('Загрузка примера данных...');
    
    // Очищаем старые данные
    dataPoints = [];
    nextId = 1;
    
    const samplePoints = [
        {label: 'Январь 2024', value: 45000, category: 'sales', color: '#3B82F6'},
        {label: 'Февраль 2024', value: 52000, category: 'sales', color: '#3B82F6'},
        {label: 'Март 2024', value: 48000, category: 'marketing', color: '#8B5CF6'},
        {label: 'Апрель 2024', value: 61000, category: 'sales', color: '#3B82F6'},
        {label: 'Май 2024', value: 55000, category: 'development', color: '#10B981'},
        {label: 'Июнь 2024', value: 72000, category: 'sales', color: '#3B82F6'},
        {label: 'Июль 2024', value: 68000, category: 'support', color: '#F59E0B'},
        {label: 'Август 2024', value: 75000, category: 'sales', color: '#3B82F6'},
        {label: 'Сентябрь 2024', value: 70000, category: 'marketing', color: '#8B5CF6'},
        {label: 'Октябрь 2024', value: 82000, category: 'sales', color: '#3B82F6'}
    ];
    
    samplePoints.forEach((point, index) => {
        dataPoints.push({
            id: index + 1,
            ...point,
            timestamp: new Date(2024, index, 1).toISOString()
        });
    });
    
    nextId = samplePoints.length + 1;
    
    saveData();
    updateDataFromPoints();
    showMessage('Загружены примерные данные (10 точек)', 'success');
}

// Экспорт данных
function exportData() {
    console.log('Экспорт данных...');
    
    if (dataPoints.length === 0) {
        showMessage('Нет данных для экспорта', 'error');
        return;
    }
    
    const exportData = {
        points: dataPoints,
        summary: {
            totalPoints: dataPoints.length,
            categories: [...new Set(dataPoints.map(p => p.category))],
            exportedAt: new Date().toISOString()
        }
    };
    
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    
    const fileName = `data-export-${new Date().toISOString().slice(0, 10)}.json`;
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', fileName);
    
    document.body.appendChild(linkElement);
    linkElement.click();
    document.body.removeChild(linkElement);
    
    showMessage(`Данные экспортированы в файл ${fileName}`, 'success');
}

// Фильтрация данных
function filterData(filter) {
    console.log('Фильтрация данных по:', filter);
    
    // В этой простой версии просто показываем сообщение
    // В реальном приложении здесь была бы фильтрация данных
    if (filter === 'all') {
        updateDataFromPoints();
    } else {
        showMessage(`Фильтр "${filter}" применен`, 'info');
    }
}

// Загрузка файлов
function handleFileUpload(file) {
    console.log('Обработка загрузки файла:', file?.name);
    
    if (!file) {
        showMessage('Файл не выбран', 'error');
        return;
    }
    
    const reader = new FileReader();
    
    reader.onload = function(e) {
        try {
            let parsedData;
            const fileExt = file.name.split('.').pop().toLowerCase();
            
            if (fileExt === 'json') {
                parsedData = JSON.parse(e.target.result);
                
                // Проверяем формат
                if (parsedData.points && Array.isArray(parsedData.points)) {
                    dataPoints = parsedData.points;
                    nextId = dataPoints.length + 1;
                    updateDataFromPoints();
                    showMessage('JSON файл успешно загружен!', 'success');
                } else {
                    showMessage('Неверный формат JSON файла', 'error');
                }
            } else if (fileExt === 'csv') {
                // Простая обработка CSV
                const lines = e.target.result.split('\n').filter(line => line.trim());
                dataPoints = [];
                
                for (let i = 1; i < lines.length; i++) {
                    const values = lines[i].split(',').map(v => v.trim());
                    if (values.length >= 2) {
                        dataPoints.push({
                            id: nextId++,
                            label: values[0],
                            value: parseFloat(values[1]) || 0,
                            category: 'imported',
                            color: '#3B82F6',
                            timestamp: new Date().toISOString()
                        });
                    }
                }
                
                updateDataFromPoints();
                showMessage('CSV файл успешно загружен!', 'success');
            } else {
                showMessage('Неподдерживаемый формат файла', 'error');
            }
            
        } catch (error) {
            console.error('Ошибка загрузки файла:', error);
            showMessage(`Ошибка загрузки файла: ${error.message}`, 'error');
        }
    };
    
    reader.readAsText(file);
}

// Вспомогательные функции
function getRandomColor() {
    return `hsl(${Math.random() * 360}, 70%, 60%)`;
}

function adjustColor(color, amount) {
    if (color.startsWith('rgb')) {
        const rgb = color.match(/\d+/g);
        return `rgb(${rgb.map(c => Math.max(0, Math.min(255, parseInt(c) + amount))).join(',')})`;
    }
    return color;
}

function getColorForCategory(name, index) {
    const colors = [
        '#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', 
        '#EF4444', '#06b6d4', '#8b5cf6', '#ec4899'
    ];
    return colors[index % colors.length];
}

// Показ уведомлений
function showMessage(text, type) {
    console.log(`Показ уведомления [${type}]:`, text);
    
    // Удаляем старые уведомления
    const oldMessages = document.querySelectorAll('.message');
    oldMessages.forEach(msg => msg.remove());
    
    // Создаем новое уведомление
    const message = document.createElement('div');
    message.className = `message message-${type}`;
    message.textContent = text;
    message.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 20px;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 10000;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        animation: slideIn 0.3s ease-out;
    `;
    
    // Стили по типу
    if (type === 'success') {
        message.style.background = '#10b981';
    } else if (type === 'error') {
        message.style.background = '#ef4444';
    } else {
        message.style.background = '#3b82f6';
    }
    
    // Анимация
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(message);
    
    // Автоматическое удаление через 4 секунды
    setTimeout(() => {
        message.style.animation = 'slideOut 0.3s ease-out forwards';
        setTimeout(() => {
            if (message.parentNode) {
                message.remove();
            }
        }, 300);
    }, 4000);
    
    // Добавляем кнопку закрытия
    const closeBtn = document.createElement('button');
    closeBtn.innerHTML = '&times;';
    closeBtn.style.cssText = `
        background: none;
        border: none;
        color: white;
        font-size: 20px;
        cursor: pointer;
        margin-left: 10px;
        padding: 0 5px;
    `;
    closeBtn.onclick = () => {
        message.style.animation = 'slideOut 0.3s ease-out forwards';
        setTimeout(() => {
            if (message.parentNode) {
                message.remove();
            }
        }, 300);
    };
    
    message.appendChild(closeBtn);
}