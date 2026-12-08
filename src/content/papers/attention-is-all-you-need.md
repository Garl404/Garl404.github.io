---
title: Attention Is All You Need
authors: Ashish Vaswani, Noam Shazeer, Niki Parmar, Jakob Uszkoreit, Llion Jones, Aidan N. Gomez, Łukasz Kaiser, Illia Polosukhin
venue: NeurIPS
year: 2017
tags: [Transformer, 注意力机制, NLP]
summary: 用纯注意力机制替换循环与卷积，提出 Transformer，成为此后几乎所有大模型的基础架构。
arxiv: https://arxiv.org/abs/1706.03762
pdf: https://arxiv.org/pdf/1706.03762
doi: 10.48550/arXiv.1706.03762
date: 2017-06-12
---

## 一句话

序列建模不必依赖循环结构：自注意力加上位置编码，就能并行地建模长距离依赖。

## 问题

RNN 必须按时间步串行计算，难以并行；CNN 的卷积核感受野有限，建模远距离依赖需要堆叠很多层。两者在长序列上都有明显的效率瓶颈。

## 方法要点

- **缩放点积注意力**：`softmax(QKᵀ / √d_k) · V`。除以 `√d_k` 是为了避免点积随维度增长而方差过大，导致 softmax 进入饱和区、梯度消失。
- **多头注意力**：把表示切分成 h 个头分别做注意力，再拼接投影。不同头可以学到不同的对齐关系。
- **位置编码**：用不同频率的正弦、余弦函数注入位置信息，不引入额外参数，并且能外推到训练时未见过的长度。
- **残差 + LayerNorm**：每个子层后接 `LayerNorm(x + Sublayer(x))`，让深层堆叠可训练。
- **编码器/解码器各 6 层**，`d_model = 512`，8 个头，前馈层维度 2048。

训练细节：Adam，学习率带 warmup，label smoothing 0.1，dropout 0.1。

## 证据

- WMT 2014 英德：BLEU **28.4**，比此前最好结果高 2 个点以上。
- WMT 2014 英法：BLEU **41.8**，单模型达到当时最优。
- 训练成本显著降低：base 模型在 8 张 P100 上训练约 12 小时，big 模型约 3.5 天。

## 我的疑问

1. 位置编码的外推性在超长序列上究竟如何？后来的 RoPE、ALiBi 基本回答了"不行，需要换"。
2. 自注意力的复杂度是 `O(n²)`，长文本场景依旧是瓶颈。
3. 论文没有给出注意力头的可解释性证据，多头到底学到了什么，是后续大量工作的话题。

## 延伸

这篇论文的价值不只是"效果更好"，而是提供了一个**可并行、可扩展**的骨架。之后的 BERT、GPT 系列都是在这个骨架上换训练目标。
