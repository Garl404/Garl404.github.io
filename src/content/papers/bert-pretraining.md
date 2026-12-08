---
title: BERT - Pre-training of Deep Bidirectional Transformers
authors: Jacob Devlin, Ming-Wei Chang, Kenton Lee, Kristina Toutanova
venue: NAACL
year: 2019
tags: [BERT, 预训练, 表示学习]
summary: 用双向 Transformer 做大规模无监督预训练，再微调即可在 11 项 NLP 任务上刷新纪录。
arxiv: https://arxiv.org/abs/1810.04805
pdf: https://arxiv.org/pdf/1810.04805
doi: 10.48550/arXiv.1810.04805
date: 2018-10-11
---

## 一句话

把 Transformer 编码器堆深，用"完形填空 + 下一句预测"预训练，得到一个可以迁移到几乎所有 NLP 任务的通用表示。

## 问题

在此之前，预训练语言模型要么是单向的（ELMo 的双向 LSTM 只是两个方向拼接），要么无法同时看到左右上下文（GPT 的自回归结构）。而很多任务（问答、命名实体识别）恰恰需要真正的双向信息。

## 方法要点

- **Masked LM（MLM）**：随机遮盖 15% 的 token，让模型还原。其中 80% 替换为 `[MASK]`、10% 换成随机词、10% 保持不变，以缓解预训练与微调之间的不匹配。
- **Next Sentence Prediction（NSP）**：判断两个句子是否为原文相邻句，用于学习句间关系。后来 RoBERTa 等工作认为它在很多任务上收益有限。
- **输入表示**：`[CLS]` + 句子 A + `[SEP]` + 句子 B + `[SEP]`，token、位置、句子段三种 embedding 相加。
- **规模**：base 12 层 / 768 维 / 12 头（1.1 亿参数），large 24 层 / 1024 维 / 16 头（3.4 亿参数）。WordPiece 词表 3 万。
- **微调**：任务特定输出层 + 全参数微调，无需大幅改动结构。

## 证据

- GLUE 平均分 base 版 **80.5%**，large 版 **82.1%**，当时 SOTA。
- SQuAD v1.1 F1 **93.2**，SQuAD v2.0 F1 **83.1**。
- 消融显示：去掉 NSP 或改成单向，都会显著掉点。

## 我的疑问

1. `[MASK]` 在预训练出现、在微调时不出现，这个 gap 真的靠 80/10/10 就能抹平吗？
2. 三个超大模型在 GLUE 上的差异是否在统计显著范围内。
3. 后续的 RoBERTa 表明：去掉 NSP、动态 mask、更大 batch 和更多数据，就能明显更好——说明原论文的训练配方偏保守。

## 延伸

BERT 之后，"预训练 + 微调"成为标准范式，直到 GPT-3 把范式推向"预训练 + 提示"。这条演化线值得单独梳理一篇。
