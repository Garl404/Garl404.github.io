# 深度学习阅读清单

一份按主题整理的清单，配合站内的论文笔记使用。标记 ★ 的是我认为值得反复读的。

## 基础架构

- ★ **Attention Is All You Need** — Vaswani et al., NeurIPS 2017 · [arXiv:1706.03762](https://arxiv.org/abs/1706.03762)
- ★ **Deep Residual Learning for Image Recognition** — He et al., CVPR 2016 · [arXiv:1512.03385](https://arxiv.org/abs/1512.03385)
- **BERT** — Devlin et al., NAACL 2019 · [arXiv:1810.04805](https://arxiv.org/abs/1810.04805)
- **Layer Normalization** — Ba, Kiros, Hinton, 2016 · [arXiv:1607.06450](https://arxiv.org/abs/1607.06450)

## 训练与优化

- **Adam: A Method for Stochastic Optimization** — Kingma & Ba, ICLR 2015 · [arXiv:1412.6980](https://arxiv.org/abs/1412.6980)
- **Bag of Tricks for Image Classification** — He et al., CVPR 2019 · [arXiv:1812.01187](https://arxiv.org/abs/1812.01187)
- **Mixed Precision Training** — Micikevicius et al., ICLR 2018 · [arXiv:1710.03740](https://arxiv.org/abs/1710.03740)

## 生成模型

- **Denoising Diffusion Probabilistic Models** — Ho, Jain, Abbeel, NeurIPS 2020 · [arXiv:2006.11239](https://arxiv.org/abs/2006.11239)
- **High-Resolution Image Synthesis with Latent Diffusion** — Rombach et al., CVPR 2022 · [arXiv:2112.10752](https://arxiv.org/abs/2112.10752)

## 阅读顺序建议

1. 先读 ResNet 和 Transformer，把「残差」和「注意力」两个基本组件吃透。
2. 再读 BERT，理解「预训练 + 微调」这套范式。
3. 最后进生成模型，diffusion 的推导值得单独花时间。

## 记笔记的方式

每篇用固定的五段式：一句话 → 问题 → 方法 → 证据 → 疑问。
没有「疑问」的笔记，说明只是读懂了字面，没有进入作者的取舍。

---

最后更新：2026-12-09
