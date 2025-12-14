const { createApp } = Vue;

const API_URL = "http://localhost:3000/api";

createApp({
    data() {
        return {
            currentTab: 'diary', // diary, foods, stats
            users: [],
            currentUser: null,
            showUserForm: false,
            
            // Данные для форм
            newUser: { 
                name: '', 
                email: '', 
                birth_date: '2000-01-01', 
                weight_kg: 70, 
                height_cm: 175, 
                gender: 'male' 
            },
            newFood: { name: '', calories_per_100g: 0, proteins_per_100g: 0, fats_per_100g: 0, carbs_per_100g: 0 },
            newMeal: { date: new Date().toISOString().split('T')[0], food_id: '', weight: 100 },
            
            // Списки данных
            foods: [],
            meals: [],
            
            // Статистика
            statsDate: new Date().toISOString().split('T')[0],
            dailyStats: null
        }
    },
    methods: {
        // --- USERS ---
        async fetchUsers() {
            try {
                const res = await axios.get(`${API_URL}/users`);
                this.users = res.data;
            } catch (e) { console.error(e); }
        },
        async createUser() {
            if(!this.newUser.name || !this.newUser.email) return alert("Введите имя и email!");

            try {
                // Отправляем все поля, которые требует User.js
                await axios.post(`${API_URL}/users`, this.newUser);

                // Сброс формы к дефолтным значениям
                this.newUser = { 
                    name: '', 
                    email: '', 
                    birth_date: '2000-01-01', 
                    weight_kg: 70, 
                    height_cm: 175, 
                    gender: 'male' 
                };

                this.showUserForm = false;
                this.fetchUsers();
                alert("Пользователь успешно создан!");
            } catch (e) {
                console.error(e);
                // Вывод конкретной ошибки от сервера
                alert("Ошибка: " + (e.response && e.response.data && e.response.data.error ? e.response.data.error : e.message));
            }
        },
        onUserChange() {
            // При смене юзера обновляем данные
            this.fetchMeals();
            this.loadDailyStats();
        },

        // --- FOODS ---
        async fetchFoods() {
            const res = await axios.get(`${API_URL}/foods`);
            this.foods = res.data;
        },
        async addFood() {
            await axios.post(`${API_URL}/foods`, this.newFood);
            this.newFood = { name: '', calories_per_100g: 0, proteins_per_100g: 0, fats_per_100g: 0, carbs_per_100g: 0 };
            this.fetchFoods();
        },
        async deleteFood(id) {
            if(confirm('Удалить продукт?')) {
                await axios.delete(`${API_URL}/foods/${id}`);
                this.fetchFoods();
            }
        },

        // --- MEALS ---
        async fetchMeals() {
            const res = await axios.get(`${API_URL}/meals`);
            if (this.currentUser) {
                this.meals = res.data.filter(m => m.user_id && m.user_id._id === this.currentUser._id);
            }
        },
        async addMeal() {
            if (!this.currentUser || !this.newMeal.food_id) return alert("Заполните поля");
            
            const payload = {
                user_id: this.currentUser._id,
                food_id: this.newMeal.food_id,
                weight: this.newMeal.weight,
                date: this.newMeal.date
            };

            await axios.post(`${API_URL}/meals`, payload);
            this.fetchMeals();
            alert("Записано!");
        },
        async deleteMeal(id) {
            await axios.delete(`${API_URL}/meals/${id}`);
            this.fetchMeals();
        },

        // --- STATS ---
        async loadDailyStats() {
            if (!this.currentUser) return;
            try {
                const res = await axios.get(`${API_URL}/stats?user_id=${this.currentUser._id}&date=${this.statsDate}`);
                this.dailyStats = res.data;
            } catch (e) {
                console.error(e);
                this.dailyStats = null;
            }
        },

        // Утилиты
        formatDate(str) {
            return str ? str.split('T')[0] : '';
        }
    },
    mounted() {
        // При запуске грузим списки
        this.fetchUsers();
        this.fetchFoods();
    }
}).mount('#app');