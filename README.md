# ROC曲线绘制工具

本工具用于绘制ROC曲线并计算AUC值，适用于评估二分类模型的性能。

## 环境要求

- Python 3.6或更高版本
- 以下Python包：
  - numpy
  - matplotlib
  - scikit-learn

## 安装步骤

### 1. 安装Python

如果您的系统中尚未安装Python，请从官方网站下载并安装：
[Python官方下载页面](https://www.python.org/downloads/)

**注意：** 在安装过程中，请勾选"Add Python to PATH"选项。

### 2. 安装依赖包

打开命令提示符（CMD）或终端，运行以下命令安装所需的Python包：

```bash
pip install numpy matplotlib scikit-learn
```

## 使用方法

### 1. 修改数据

打开`roc_curve.py`文件，根据您的实际数据修改以下变量：

- `y_true`: 真实标签数组（0表示负类，1表示正类）
- `y_prob`: 模型预测的正类概率数组

### 2. 运行脚本

在命令提示符（CMD）或终端中，导航到脚本所在目录，然后运行：

```bash
python roc_curve.py
```

### 3. 查看结果

脚本执行后，将生成一个名为`roc_curve.png`的图像文件，包含绘制好的ROC曲线和AUC值。

## 示例

脚本中包含了一个示例，使用模拟数据绘制ROC曲线。您可以直接运行脚本查看效果。

## 文件说明

- `roc_curve.py`: 主脚本文件，包含ROC曲线绘制和AUC计算的代码
- `roc_curve.png`: 生成的ROC曲线图像（运行脚本后生成）
- `README.md`: 本说明文件

## 技术细节

- 使用`sklearn.metrics`模块中的`roc_curve`和`auc`函数计算ROC曲线和AUC值
- 使用`matplotlib`库绘制ROC曲线
- 曲线颜色使用深橙色，AUC值显示在图例中
- 包含随机猜测的基准线（对角线）

## 自定义

您可以根据需要修改以下参数：

- 图形大小：修改`plt.figure(figsize=(6, 5))`中的数值
- 曲线颜色：修改`color="darkorange"`中的颜色值
- 线条粗细：修改`lw=2`中的数值
- 标题和标签：修改`plt.title()`、`plt.xlabel()`和`plt.ylabel()`中的文本

## 注意事项

- 确保输入数据的格式正确，`y_true`和`y_prob`的长度必须相同
- 确保预测概率是模型输出的正类概率，而不是二分类的预测结果
- 如果您使用的是其他机器学习框架，可以将模型输出的概率转换为numpy数组后使用