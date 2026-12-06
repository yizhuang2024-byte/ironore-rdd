# 鐵礦石 × 氣旋監測站（草稿版）

網站：https://yizhuang2024-byte.github.io/ironore-rdd/

- 內容依國立中山大學 DBA 論文草稿《颶風對澳洲鐵礦石價格波動之影響》v3.0（2026-11-26），尚未經指導教授審定，數字與結論會再更新。
- `data/`：從論文表格轉出的事件研究結果（events、cars、robustness、placebo），每份都註明來源表格與資料檔。
- `site/index.html` 是網頁原稿；改完後執行 `python3 tools/build_pages.py` 產生根目錄的 `index.html`。推上 main 後，workflow 會自動同步到發布用的 `gh-pages` 分支。
- 論文用的期貨價格（Investing.com CME TIOc1）不能公開轉載，所以網站目前不放價格走勢，等取得可公開展示的價格資料再加。
- 舊版「鐵礦石×颶風 RDD分析系統」已於 2026-12-06 下架，原始程式保留在 git 歷史（commit 7b5c866）。
- 每日價格、BOM 即時氣旋、新聞重點、GARCH 波動預測還在建置中。
