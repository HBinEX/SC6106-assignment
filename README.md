# Blockchain App

一个区块链 DApp 演示：Flask 提供网页，页面通过 Web3.js 和 MetaMask 调用部署在 Sepolia 测试网上的四个智能合约。

| 页面 | 合约 | 功能 |
|---|---|---|
| Transfer Money | `TransferMoney.sol` | 记录一笔转账（付款方、收款方、金额），并读回最近一笔 |
| Store Money | `StoreMoney.sol` | 记录一笔存款（存款人、金额），并读回最近一笔 |
| Invoice Tracker | `InvoiceTracker.sol` | 把发票标记为已付 / 未付，查看金额和状态 |
| Simple Vote | `SimpleVote.sol` | 投 Yes / No 票，查看票数 |
| User Log | 无（SQLite） | 查看、清空登录记录 |

合约只在链上**记录数据**，不会真的转移 ETH。

## 目录

```
app.py            Flask 后端：路由 + 登录日志
contracts.json    链 ID 和四个合约地址（部署后填写）
contracts/        四个 Solidity 合约
static/abis.js    四个合约的 ABI
static/dapp.js    钱包连接、网络检查、合约调用的公共逻辑
templates/        页面模板
```

## 第一步：本地运行

需要 Python 3.10 以上。

```powershell
pip install -r requirements.txt
```

```powershell
python app.py
```

打开 http://localhost:5000 。登录、主菜单、用户日志不需要钱包；四个合约页面要在装有 MetaMask 的浏览器里才能操作。合约地址统一放在 `contracts.json` 里，部署新合约的方法见第三、四步。

> 如果启动时报 `DLL load failed while importing _sqlite3`，说明当前 Python 环境缺少 SQLite 库（Anaconda 的 base 环境损坏时会这样）。新建一个环境即可：
> `conda create -n blockchain-app python=3.12 flask`，然后 `conda activate blockchain-app`。

## 第二步：准备钱包

1. 浏览器安装 MetaMask 扩展并创建钱包。
2. 在 MetaMask 的网络列表里打开「显示测试网络」，切换到 **Sepolia**。
3. 从 Sepolia 水龙头领取测试 ETH（搜索 "Sepolia faucet"），部署和调用合约都要用它付 gas。

## 第三步：用 Remix 部署合约

对 `contracts/` 里的四个文件各做一遍：

1. 打开 https://remix.ethereum.org ，新建同名文件，粘贴合约代码。
2. 「Solidity Compiler」选 0.8.20 或更高版本，点 Compile。
3. 「Deploy & Run Transactions」里 Environment 选 **Injected Provider - MetaMask**，确认网络是 Sepolia。
4. 点 Deploy，在 MetaMask 里确认。
   - `InvoiceTracker` 部署时要在 Deploy 按钮旁填发票金额，例如 `1000`。
   - `SimpleVote.sol` 里的合约名是 `simpleVote`，在 Contract 下拉框里选它。
5. 部署完成后，在「Deployed Contracts」里复制合约地址。

## 第四步：填写合约地址

把四个地址填进 `contracts.json`：

```json
{
  "chain_id": 11155111,
  "contracts": {
    "TransferMoney": "0x...",
    "StoreMoney": "0x...",
    "InvoiceTracker": "0x...",
    "SimpleVote": "0x..."
  }
}
```

保存后刷新页面即可，不用重启服务。`11155111` 是 Sepolia 的链 ID。

## 第五步：使用

在装有 MetaMask 的浏览器里打开 http://localhost:5000 ，进入任一合约页面：

- 写入类按钮（Transfer、Store、Pay Invoice、Vote 等）会弹出 MetaMask 让你确认并支付 gas，确认后等几秒到十几秒上链。
- 查看类按钮（View …）只读链上数据，免费、不弹窗。
- 钱包不在 Sepolia 时，页面会请求 MetaMask 切换网络。

## 当前配置的合约

`contracts.json` 里的地址都在 Sepolia 上：

- `TransferMoney`、`StoreMoney`、`InvoiceTracker` 用的是课程示例应用里已部署的合约，接口与 `contracts/` 下的同名文件一致。
- `SimpleVote` 对应课程提供的 `vote.sol`（合约名 `simpleVote`），自行部署后把地址填在 `SimpleVote` 一项。注意它的 `result()` 返回顺序是（No, Yes）。

想换成自己部署的合约，按第三步部署后替换对应地址即可。

## 部署到 Render

1. 把代码推送到 GitHub。
2. 在 https://render.com 新建 Web Service，选择该仓库。
3. Build Command 填 `pip install -r requirements.txt`，Start Command 填 `gunicorn app:app`，实例类型选 Free。
4. 部署完成后访问 Render 给出的 `https://….onrender.com` 网址。

Render 免费实例的磁盘不持久，重启后用户日志会清空；一段时间没人访问会休眠，再次打开要等几十秒。

## 修改合约时

如果改了合约的函数名、参数或返回值，要同步修改 `static/abis.js` 里对应的 ABI，然后重新部署并更新 `contracts.json` 里的地址。

## 已知限制

- 没有登录鉴权，任何人都能查看和清空用户日志，仅适合演示。
- `SimpleVote` 不限制重复投票。
- `python app.py` 用的是 Flask 开发服务器；正式部署到 Linux 时用 `gunicorn app:app`。
