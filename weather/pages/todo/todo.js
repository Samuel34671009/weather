// pages/todo/todo.js 
 Page({ 
   data: { 
     todoList: [], // 待办列表 
     inputValue: '' // 输入框内容 
   }, 
 
   // 读取本地待办数据 
   getTodoList() { 
     const todoList = wx.getStorageSync('todoList') || []; 
     this.setData({ todoList }); 
   }, 
 
   // 输入框变化事件
   onInput(e) {
     this.setData({ inputValue: e.detail.value });
   },

   // 新增待办 
   addTodo() { 
     if (!this.data.inputValue.trim()) { 
       wx.showToast({ title: '请输入待办内容', icon: 'none' }); 
       return; 
     } 
     // 生成唯一ID（时间戳+随机数） 
     const newTodo = { 
       id: Date.now() + Math.random().toString(36).substr(2, 9), 
       content: this.data.inputValue, 
       isDone: false, 
       createTime: new Date().toLocaleString() 
     }; 
     // 更新数据 
     const newTodoList = [...this.data.todoList, newTodo]; 
     this.setData({ 
       todoList: newTodoList, 
       inputValue: '' // 清空输入框 
     }); 
     // 同步至本地存储 
     wx.setStorageSync('todoList', newTodoList); 
   }, 
 
   // 切换待办完成状态 
   toggleTodo(e) { 
     const id = e.currentTarget.dataset.id; 
     const newTodoList = this.data.todoList.map(item => { 
       if (item.id === id) { 
         item.isDone = !item.isDone; 
       } 
       return item; 
     }); 
     this.setData({ todoList: newTodoList }); 
     wx.setStorageSync('todoList', newTodoList); 
   }, 
 
   // 删除待办 
   deleteTodo(e) { 
     const id = e.currentTarget.dataset.id; 
     wx.showModal({ 
       title: '确认删除', 
       content: '是否删除该待办？', 
       success: (res) => { 
         if (res.confirm) { 
           const newTodoList = this.data.todoList.filter(item => item.id !== id); 
           this.setData({ todoList: newTodoList }); 
           wx.setStorageSync('todoList', newTodoList); 
         } 
       } 
     }); 
   },

   // 页面加载时调用
   onLoad() {
     this.getTodoList();
   } 
 });