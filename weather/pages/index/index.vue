<template>
  <div class="container">
    <view class="header">
      <h1>ROC曲线绘制工具</h1>
      <p>用于绘制ROC曲线并计算AUC值，评估二分类模型性能</p>
    </view>

    <view class="input-section">
      <view class="input-item">
        <label>真实标签 (0或1，用逗号分隔):</label>
        <textarea 
          v-model="yTrueInput" 
          placeholder="例如: 0,0,1,0,0,1,1,0,1,1"
          rows="3"
        ></textarea>
      </view>

      <view class="input-item">
        <label>预测概率 (0-1之间的数值，用逗号分隔):</label>
        <textarea 
          v-model="yProbInput" 
          placeholder="例如: 0.1,0.2,0.6,0.3,0.4,0.7,0.8,0.4,0.9,0.8"
          rows="3"
        ></textarea>
      </view>

      <button class="draw-btn" @click="drawROC">绘制ROC曲线</button>
      <button class="example-btn" @click="loadExample">加载示例数据</button>
    </view>

    <view class="result-section" v-if="showResult">
      <view class="auc-result">
        <text class="auc-label">AUC值:</text>
        <text class="auc-value">{{ aucValue.toFixed(2) }}</text>
      </view>
      
      <view class="canvas-container">
        <canvas canvas-id="rocCanvas" class="roc-canvas"></canvas>
      </view>
    </view>
  </div>
</template>

<script>
export default {
  data() {
    return {
      yTrueInput: '',
      yProbInput: '',
      showResult: false,
      aucValue: 0
    }
  },
  
  onReady() {
    // 页面加载时自动加载示例数据
    this.loadExample();
  },
  
  methods: {
    // 加载示例数据
    loadExample() {
      this.yTrueInput = '0,0,1,0,0,1,1,0,1,1';
      this.yProbInput = '0.1,0.2,0.6,0.3,0.4,0.7,0.8,0.4,0.9,0.8';
      this.drawROC();
    },
    
    // 解析输入数据
    parseInput() {
      try {
        const yTrue = this.yTrueInput.split(',').map(val => parseFloat(val.trim()));
        const yProb = this.yProbInput.split(',').map(val => parseFloat(val.trim()));
        
        if (yTrue.length !== yProb.length) {
          uni.showToast({ title: '真实标签和预测概率数量必须相同', icon: 'none' });
          return null;
        }
        
        if (yTrue.some(val => val !== 0 && val !== 1)) {
          uni.showToast({ title: '真实标签只能是0或1', icon: 'none' });
          return null;
        }
        
        if (yProb.some(val => val < 0 || val > 1)) {
          uni.showToast({ title: '预测概率必须在0-1之间', icon: 'none' });
          return null;
        }
        
        return { yTrue, yProb };
      } catch (e) {
        uni.showToast({ title: '输入格式错误，请检查数据', icon: 'none' });
        return null;
      }
    },
    
    // 计算ROC曲线和AUC值
    calculateROC(yTrue, yProb) {
      // 合并数据并按概率降序排序
      const sorted = yTrue.map((trueVal, index) => ({
        trueVal,
        prob: yProb[index]
      })).sort((a, b) => b.prob - a.prob);
      
      // 计算正样本和负样本数量
      const posCount = yTrue.filter(val => val === 1).length;
      const negCount = yTrue.length - posCount;
      
      if (posCount === 0 || negCount === 0) {
        uni.showToast({ title: '数据中必须包含正样本和负样本', icon: 'none' });
        return null;
      }
      
      // 计算ROC曲线点
      let tpr = [0]; // 真正率
      let fpr = [0]; // 假正率
      
      for (let i = 0; i < sorted.length; i++) {
        const { trueVal } = sorted[i];
        
        // 计算当前阈值下的TP和FP
        const tp = sorted.slice(0, i + 1).filter(item => item.trueVal === 1).length;
        const fp = sorted.slice(0, i + 1).filter(item => item.trueVal === 0).length;
        
        tpr.push(tp / posCount);
        fpr.push(fp / negCount);
      }
      
      // 添加(1,1)点
      tpr.push(1);
      fpr.push(1);
      
      return { fpr, tpr };
    },
    
    // 计算AUC值（梯形法则）
    calculateAUC(fpr, tpr) {
      let auc = 0;
      for (let i = 1; i < fpr.length; i++) {
        const deltaFpr = fpr[i] - fpr[i - 1];
        const avgTpr = (tpr[i] + tpr[i - 1]) / 2;
        auc += deltaFpr * avgTpr;
      }
      return auc;
    },
    
    // 绘制ROC曲线
    drawROC() {
      const inputData = this.parseInput();
      if (!inputData) return;
      
      const { yTrue, yProb } = inputData;
      const rocData = this.calculateROC(yTrue, yProb);
      if (!rocData) return;
      
      const { fpr, tpr } = rocData;
      const auc = this.calculateAUC(fpr, tpr);
      
      this.aucValue = auc;
      this.showResult = true;
      
      // 使用Canvas绘制ROC曲线
      this.drawCanvas(fpr, tpr, auc);
    },
    
    // Canvas绘制函数
    drawCanvas(fpr, tpr, auc) {
      const ctx = uni.createCanvasContext('rocCanvas');
      const canvasWidth = 600;
      const canvasHeight = 500;
      const padding = 60;
      
      // 清空画布
      ctx.clearRect(0, 0, canvasWidth, canvasHeight);
      
      // 设置坐标系
      const xScale = (canvasWidth - 2 * padding) / 1;
      const yScale = (canvasHeight - 2 * padding) / 1;
      
      // 绘制网格线
      ctx.setStrokeStyle('#e0e0e0');
      ctx.setLineWidth(0.5);
      
      for (let i = 0; i <= 10; i++) {
        const x = padding + (i / 10) * xScale;
        const y = canvasHeight - padding - (i / 10) * yScale;
        
        // 竖线
        ctx.beginPath();
        ctx.moveTo(x, padding);
        ctx.lineTo(x, canvasHeight - padding);
        ctx.stroke();
        
        // 横线
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(canvasWidth - padding, y);
        ctx.stroke();
      }
      
      // 绘制坐标轴
      ctx.setStrokeStyle('#333');
      ctx.setLineWidth(2);
      
      // X轴
      ctx.beginPath();
      ctx.moveTo(padding, canvasHeight - padding);
      ctx.lineTo(canvasWidth - padding, canvasHeight - padding);
      ctx.stroke();
      
      // Y轴
      ctx.beginPath();
      ctx.moveTo(padding, padding);
      ctx.lineTo(padding, canvasHeight - padding);
      ctx.stroke();
      
      // 绘制坐标轴标签
      ctx.setFontSize(12);
      ctx.setFillStyle('#666');
      ctx.setTextAlign('center');
      ctx.fillText('False Positive Rate', canvasWidth / 2, canvasHeight - 10);
      
      ctx.setTextAlign('center');
      ctx.save();
      ctx.translate(padding / 2, canvasHeight / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText('True Positive Rate', 0, 0);
      ctx.restore();
      
      // 绘制基准线（对角线）
      ctx.setStrokeStyle('navy');
      ctx.setLineWidth(2);
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(padding, canvasHeight - padding);
      ctx.lineTo(canvasWidth - padding, padding);
      ctx.stroke();
      ctx.setLineDash([]);
      
      // 绘制ROC曲线
      ctx.setStrokeStyle('darkorange');
      ctx.setLineWidth(3);
      ctx.beginPath();
      
      for (let i = 0; i < fpr.length; i++) {
        const x = padding + fpr[i] * xScale;
        const y = canvasHeight - padding - tpr[i] * yScale;
        
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      
      ctx.stroke();
      
      // 绘制标题和图例
      ctx.setFontSize(16);
      ctx.setFillStyle('#333');
      ctx.setTextAlign('center');
      ctx.fillText('Logistic Regression - ROC Curve', canvasWidth / 2, padding / 2);
      
      // 图例
      ctx.setFontSize(14);
      ctx.setTextAlign('left');
      
      // ROC曲线图例
      ctx.setFillStyle('darkorange');
      ctx.fillRect(padding + 20, padding + 20, 20, 5);
      ctx.setFillStyle('#333');
      ctx.fillText(`ROC Curve (AUC = ${auc.toFixed(2)})`, padding + 50, padding + 25);
      
      // 基准线图例
      ctx.setStrokeStyle('navy');
      ctx.setLineWidth(2);
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(padding + 20, padding + 45);
      ctx.lineTo(padding + 40, padding + 45);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.setFillStyle('#333');
      ctx.fillText('Random Guess', padding + 50, padding + 50);
      
      // 绘制刻度
      ctx.setFontSize(10);
      ctx.setFillStyle('#666');
      ctx.setTextAlign('center');
      
      // X轴刻度
      for (let i = 0; i <= 10; i++) {
        const x = padding + (i / 10) * xScale;
        const val = (i / 10).toFixed(1);
        ctx.fillText(val, x, canvasHeight - padding + 20);
      }
      
      // Y轴刻度
      ctx.setTextAlign('right');
      for (let i = 0; i <= 10; i++) {
        const y = canvasHeight - padding - (i / 10) * yScale;
        const val = (i / 10).toFixed(1);
        ctx.fillText(val, padding - 10, y + 5);
      }
      
      ctx.draw();
    }
  }
}
</script>

<style scoped>
.container {
  padding: 20rpx;
  background-color: #f5f5f5;
  min-height: 100vh;
}

.header {
  text-align: center;
  margin-bottom: 30rpx;
  background-color: white;
  padding: 30rpx;
  border-radius: 10rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.1);
}

.header h1 {
  font-size: 36rpx;
  color: #333;
  margin-bottom: 10rpx;
}

.header p {
  font-size: 24rpx;
  color: #666;
  margin: 0;
}

.input-section {
  background-color: white;
  padding: 30rpx;
  border-radius: 10rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.1);
  margin-bottom: 30rpx;
}

.input-item {
  margin-bottom: 30rpx;
}

.input-item label {
  display: block;
  font-size: 28rpx;
  color: #333;
  margin-bottom: 10rpx;
  font-weight: bold;
}

.input-item textarea {
  width: 100%;
  height: 150rpx;
  border: 1rpx solid #ddd;
  border-radius: 8rpx;
  padding: 20rpx;
  font-size: 26rpx;
  resize: none;
  background-color: #fafafa;
}

.draw-btn {
  width: 100%;
  height: 80rpx;
  line-height: 80rpx;
  background-color: #07c160;
  color: white;
  border: none;
  border-radius: 8rpx;
  font-size: 30rpx;
  margin-bottom: 20rpx;
}

.example-btn {
  width: 100%;
  height: 80rpx;
  line-height: 80rpx;
  background-color: #1989fa;
  color: white;
  border: none;
  border-radius: 8rpx;
  font-size: 30rpx;
}

.result-section {
  background-color: white;
  padding: 30rpx;
  border-radius: 10rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.1);
}

.auc-result {
  text-align: center;
  margin-bottom: 30rpx;
  padding: 20rpx;
  background-color: #f0f9ff;
  border-radius: 8rpx;
}

.auc-label {
  font-size: 28rpx;
  color: #666;
  margin-right: 20rpx;
}

.auc-value {
  font-size: 48rpx;
  font-weight: bold;
  color: #07c160;
}

.canvas-container {
  display: flex;
  justify-content: center;
  margin: 20rpx 0;
}

.roc-canvas {
  width: 600rpx;
  height: 500rpx;
  background-color: white;
  border: 1rpx solid #ddd;
  border-radius: 8rpx;
}

.empty-tip {
  text-align: center;
  padding: 60rpx 0;
  color: #999;
  font-size: 28rpx;
}
</style>