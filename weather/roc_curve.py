import numpy as np
import matplotlib.pyplot as plt
from sklearn.metrics import roc_curve, auc

# 模拟真实标签（0: 正常血压, 1: 高血压）
y_true = np.array([0, 0, 1, 0, 0, 1, 1, 0, 1, 1])

# 模拟预测概率（实际为模型输出的“高血压概率”）
y_prob = np.array([0.1, 0.2, 0.6, 0.3, 0.4, 0.7, 0.8, 0.4, 0.9, 0.8])

# 计算ROC曲线和AUC值
fpr, tpr, _ = roc_curve(y_true, y_prob)
roc_auc = auc(fpr, tpr)

# 绘制ROC曲线
plt.figure(figsize=(6, 5))
plt.plot(fpr, tpr, color="darkorange", lw=2, label=f"AUC = {roc_auc:.2f}")
plt.plot([0, 1], [0, 1], "navy", lw=2, linestyle="--")  # 随机猜测的基准线
plt.xlabel("False Positive Rate")
plt.ylabel("True Positive Rate")
plt.title("Logistic Regression - ROC Curve")
plt.legend()
plt.grid(True)  # 添加网格线
plt.tight_layout()  # 优化布局

# 保存图形
plt.savefig("roc_curve.png", dpi=300)
print("ROC曲线已保存为 roc_curve.png")

# 显示图形（如果在交互式环境中运行）
# plt.show()