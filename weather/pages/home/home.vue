<template>
  <view class="container">
    <!-- 天气展示组件（全端适配样式） -->
    <view class="weather-card" v-if="weatherData">
      <text class="city">{{weatherData.city}}</text>
      <text class="temp">{{weatherData.temp}}℃</text>
      <text class="status">{{weatherData.text}} {{weatherData.wind}}</text>
    </view>

    <!-- 待办输入框 -->
    <view class="input-box">
      <input 
        v-model="inputValue" 
        placeholder="请输入待办内容" 
        class="input"
        @input="onInputChange"
      />
      <button class="btn" @click="addTodo">添加</button>
    </view>

    <!-- 待办列表 -->
    <scroll-view class="todo-list" scroll-y>
      <view 
        class="todo-item" 
        v-for="item in todoList" 
        :key="item.id"
        :class="{done: item.isDone}"
      >
        <checkbox 
          :checked="item.isDone" 
          @change="() => toggleTodo(item.id)"
        />
        <text class="todo-content">{{item.content}}</text>
        <button class="del-btn" @click="() => deleteTodo(item.id)">删除</button>
      </view>
    </scroll-view>
  </view>
</template>

<script>
import { debounce } from '../../utils/util.js';
export default {
  data() {
    return {
      inputValue: '',
      todoList: [],
      weatherData: null,
      cityCode: '101010100' // 北京城市编码
    };
  },
  onLoad() {
    // 页面加载：读取待办+获取天气
    this.getTodoList();
    this.getWeather();
  },
  methods: {
    // 1. 天气获取（全端兼容的网络请求）
    getWeather() {
      // 检查缓存（uni-app本地存储全端通用）
      const weatherCache = uni.getStorageSync('weatherCache');
      if (weatherCache && Date.now() - weatherCache.timestamp < 3600000) {
        this.weatherData = weatherCache.data;
        return;
      }

      // uni.request替代wx.request，全端适配
      uni.request({
        url: 'https://devapi.qweather.com/v7/weather/now',
        method: 'GET',
        data: {
          location: this.cityCode,
          key: '你的和风天气API Key' // 替换为自己的Key
        },
        success: (res) => {
          if (res.data.code === '200') {
            const weather = {
              city: res.data.location.name,
              temp: res.data.now.temp,
              text: res.data.now.text,
              wind: `${res.data.now.windDir}${res.data.now.windScale}级`
            };
            // 缓存天气数据（全端通用存储）
            uni.setStorageSync('weatherCache', {
              data: weather,
              timestamp: Date.now()
            });
            this.weatherData = weather;
          }
        },
        fail: () => {
          uni.showToast({ title: '获取天气失败', icon: 'none' });
        }
      });
    },

    // 2. 待办管理（全端兼容的本地存储）
    getTodoList() {
      // uni.getStorageSync替代wx.getStorageSync
      const todoList = uni.getStorageSync('todoList') || [];
      this.todoList = todoList;
    },

    // 新增待办（防抖处理）
    addTodo: debounce(function() {
      if (!this.inputValue.trim()) {
        uni.showToast({ title: '请输入待办内容', icon: 'none' });
        return;
      }
      const newTodo = {
        id: Date.now() + Math.random().toString(36).substr(2, 9),
        content: this.inputValue,
        isDone: false,
        createTime: new Date().toLocaleString()
      };
      const newTodoList = [...this.todoList, newTodo];
      this.todoList = newTodoList;
      this.inputValue = '';
      // 同步存储（全端通用）
      uni.setStorageSync('todoList', newTodoList);
    }, 500),

    // 切换待办状态
    toggleTodo(id) {
      const newTodoList = this.todoList.map(item => {
        if (item.id === id) item.isDone = !item.isDone;
        return item;
      });
      this.todoList = newTodoList;
      uni.setStorageSync('todoList', newTodoList);
    },

    // 删除待办
    deleteTodo(id) {
      uni.showModal({
        title: '确认删除',
        content: '是否删除该待办？',
        success: (res) => {
          if (res.confirm) {
            const newTodoList = this.todoList.filter(item => item.id !== id);
            this.todoList = newTodoList;
            uni.setStorageSync('todoList', newTodoList);
          }
        }
      });
    },

    // 输入框防抖
    onInputChange: debounce(function(e) {
      this.inputValue = e.detail.value;
    }, 500)
  }
};
</script>

<style scoped>
/* 全端适配样式：使用rpx单位（自动适配不同屏幕） */
.container {
  padding: 20rpx;
  min-height: 100vh;
}
.weather-card {
  padding: 20rpx;
  background: #f5f5f5;
  border-radius: 10rpx;
  margin-bottom: 20rpx;
}
.city {
  font-size: 28rpx;
  color: #333;
}
.temp {
  font-size: 40rpx;
  font-weight: bold;
  color: #007aff;
}
.status {
  font-size: 24rpx;
  color: #666;
}
.input-box {
  display: flex;
  gap: 10rpx;
  margin-bottom: 20rpx;
}
.input {
  flex: 1;
  padding: 15rpx;
  border: 1px solid #eee;
  border-radius: 5rpx;
}
.btn {
  padding: 0 20rpx;
  background: #007aff;
  color: #fff;
  border: none;
  border-radius: 5rpx;
}
.todo-list {
  height: calc(100vh - 200rpx);
}
.todo-item {
  display: flex;
  align-items: center;
  padding: 15rpx;
  border-bottom: 1px solid #eee;
}
.done .todo-content {
  color: #999;
  text-decoration: line-through;
}
.del-btn {
  margin-left: auto;
  padding: 5rpx 10rpx;
  font-size: 20rpx;
  background: #ff3b30;
  color: #fff;
  border: none;
  border-radius: 5rpx;
}
</style>