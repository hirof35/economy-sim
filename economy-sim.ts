import * as readline from 'readline/promises';
import { stdin as input, stdout as output } from 'process';

type EconomicState = 'INFLATION' | 'DEFLATION' | 'STABLE';

interface SimulationData {
  year: number;
  priceIndex: number;    // 物価指数 (初期値: 100)
  salary: number;        // 年収 (初期値: 500万円)
  savings: number;       // 貯金額 (初期値: 1000万円)
  interestRate: number;  // 預金金利 (%)
  consumption: number;   // 消費意欲指数 (初期値: 100)
}

class EconomySimulator {
  private data: SimulationData;
  private inflationRate: number; // 年間物価上昇率 (%)
  private state: EconomicState;

  constructor(mode: '1' | '2' | '3') {
    this.data = {
      year: 2026,
      priceIndex: 100.0,
      salary: 500.0,
      savings: 1000.0,
      interestRate: 0.1,
      consumption: 100.0,
    };

    switch (mode) {
      case '1': // マイルドなインフレ（理想的な経済成長）
        this.state = 'INFLATION';
        this.inflationRate = 2.5;
        this.data.interestRate = 1.5;
        break;
      case '2': // ハイパーインフレ（悪性の物価高騰）
        this.state = 'INFLATION';
        this.inflationRate = 15.0;
        this.data.interestRate = 5.0;
        break;
      case '3': // デフレスパイラル（物価下落・不況）
      default:
        this.state = 'DEFLATION';
        this.inflationRate = -1.5;
        this.data.interestRate = 0.01;
        break;
    }
  }

  // 1年進めるロジック
  public nextYear(policyAction?: 'HIKE_RATE' | 'CUT_RATE' | 'STIMULUS') {
    // 政策介入によるパラメータ調整
    if (policyAction === 'HIKE_RATE') {
      this.data.interestRate += 1.5;
      this.inflationRate -= 1.2;
      this.data.consumption -= 5;
      console.log('📢 [政策] 利上げを実施！インフレを抑制しますが、消費が冷え込みます。');
    } else if (policyAction === 'CUT_RATE') {
      this.data.interestRate = Math.max(0.01, this.data.interestRate - 1.0);
      this.inflationRate += 1.0;
      this.data.consumption += 5;
      console.log('📢 [政策] 利下げを実施！市場にお金が回り、物価と消費が刺激されます。');
    } else if (policyAction === 'STIMULUS') {
      this.data.savings += 50; // 給付金50万円
      this.inflationRate += 0.8;
      this.data.consumption += 8;
      console.log('📢 [政策] 給付金を支給！手元資金が増え、消費が活性化します。');
    }

    // 経済循環の計算（スパイラル効果）
    if (this.inflationRate < 0) {
      // デフレ時：買い控えが起き、企業業績悪化で給与も下がりやすい
      this.data.consumption = Math.max(50, this.data.consumption - 3);
      this.inflationRate -= 0.2; // デフレスパイラル加速
    } else if (this.inflationRate > 0 && this.inflationRate <= 4) {
      // 適度なインフレ：消費が活発になり企業収益アップ
      this.data.consumption = Math.min(150, this.data.consumption + 2);
    }

    // 1. 年数の更新
    this.data.year += 1;

    // 2. 物価の更新
    this.data.priceIndex *= 1 + this.inflationRate / 100;

    // 3. 給与の更新（物価と消費意欲に連動するが、物価より遅れて反応する）
    const salaryGrowth = (this.inflationRate * 0.7) + ((this.data.consumption - 100) * 0.05);
    this.data.salary *= 1 + salaryGrowth / 100;

    // 4. 貯金の更新（利息の加算）
    this.data.savings *= 1 + this.data.interestRate / 100;
  }

  public printStatus() {
    // 実質購買力 = 現在の貯金額 ÷ (現在の物価指数 / 初期物価指数100)
    const realPurchasingPower = this.data.savings / (this.data.priceIndex / 100);
    const realSalary = this.data.salary / (this.data.priceIndex / 100);

    console.log('\n======================================================');
    console.log(`📅 ${this.data.year}年 | 物価変動率: ${this.inflationRate >= 0 ? '+' : ''}${this.inflationRate.toFixed(1)}% | 預金金利: ${this.data.interestRate.toFixed(2)}%`);
    console.log('------------------------------------------------------');
    console.log(`🏷️  物価指数      : ${this.data.priceIndex.toFixed(1)} (初期値: 100.0)`);
    console.log(`💰 額面年収      : ${this.data.salary.toFixed(1)} 万円 (実質価値: ${realSalary.toFixed(1)} 万円)`);
    console.log(`🏦 貯金残高      : ${this.data.savings.toFixed(1)} 万円`);
    console.log(`🛒 貯金の実質価値: ${realPurchasingPower.toFixed(1)} 万円 (初期基準での買えるモノの量)`);
    console.log(`🔥 消費意欲指数  : ${this.data.consumption.toFixed(0)}`);
    console.log('======================================================\n');
  }
}

async function main() {
  const rl = readline.createInterface({ input, output });

  console.log('=== 🇯🇵 デフレ・インフレ経済シミュレーター ===');
  console.log('初期状態: 年収500万円 / 貯金1000万円 / 物価指数100\n');
  console.log('シナリオを選択してください:');
  console.log('1: マイルドインフレ (年+2.5%の物価上昇・緩やかな成長)');
  console.log('2: 悪性インフレ     (年+15.0%の急激な物価高騰)');
  console.log('3: デフレスパイラル (年-1.5%の物価下落・買い控え不況)');

  const mode = (await rl.question('\n番号を入力 (1-3): ')).trim() as '1' | '2' | '3';
  const sim = new EconomySimulator(mode);

  sim.printStatus();

  while (true) {
    console.log('次の年のアクションを選択してください:');
    console.log('[Enter] そのまま1年進める');
    console.log('[1] 中央銀行：利上げする (インフレ抑制)');
    console.log('[2] 中央銀行：利下げする (デフレ脱却・景気刺激)');
    console.log('[3] 政府　　：給付金を配る (消費喚起)');
    console.log('[q] 終了する');

    const action = (await rl.question('> ')).trim().toLowerCase();

    if (action === 'q') {
      console.log('シミュレーションを終了します。');
      break;
    }

    let policy: 'HIKE_RATE' | 'CUT_RATE' | 'STIMULUS' | undefined;
    if (action === '1') policy = 'HIKE_RATE';
    if (action === '2') policy = 'CUT_RATE';
    if (action === '3') policy = 'STIMULUS';

    sim.nextYear(policy);
    sim.printStatus();
  }

  rl.close();
}

main();
