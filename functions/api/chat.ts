import { generateText } from 'ai';
import { createOpenAICompatible } from '@ai-sdk/openai-compatible';

interface RequestBody {
  messages: Array<{ role: string; content: string }>;
  players: Array<{
    id: string;
    team: string;
    label: string;
    x: number;
    y: number;
  }>;
  courtType: string;
}

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  // CORS headers
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  // Handle CORS preflight
  if (request.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, players, courtType } = (await request.json()) as RequestBody;

    // 检查是否配置了 AI 提供商
    if (!env.AI_API_KEY || !env.AI_BASE_URL || !env.AI_MODEL) {
      throw new Error(
        'AI provider not configured. Please set AI_API_KEY, AI_BASE_URL, and AI_MODEL environment variables.'
      );
    }

    // 使用统一的 OpenAI 兼容接口
    const provider = createOpenAICompatible({
      name: env.AI_PROVIDER_NAME || 'custom-ai',
      apiKey: env.AI_API_KEY,
      baseURL: env.AI_BASE_URL,
    });

    const model = provider(env.AI_MODEL);

    console.log(`Using AI provider: ${env.AI_PROVIDER_NAME || 'custom'}`);
    console.log(`Model: ${env.AI_MODEL}`);
    console.log(`Base URL: ${env.AI_BASE_URL}`);

    // 构建系统提示词
    const systemPrompt = `你是一个专业的篮球战术分析师。根据用户提供的场上局势，提供专业的战术建议。

当前场上信息：
- 球场类型：${courtType === 'full' ? '全场' : '半场'}
- 红方球员（A队）：${players.filter((p) => p.team === 'A').length}人
- 蓝方球员（B队）：${players.filter((p) => p.team === 'B').length}人

球员位置信息：
${players
  .map(
    (p) =>
      `${p.team === 'A' ? '红方' : '蓝方'}${p.label}号: (${p.x.toFixed(0)}%, ${p.y.toFixed(0)}%)`
  )
  .join('\n')}

可用的球员ID：
- 红方球员ID：${players
      .filter((p) => p.team === 'A')
      .map((p) => p.id)
      .join(', ')}
- 蓝方球员ID：${players
      .filter((p) => p.team === 'B')
      .map((p) => p.id)
      .join(', ')}

请以JSON格式返回战术建议，格式如下：
{
  "analysis": "对当前局势的分析",
  "strategies": [
    {
      "id": "strategy-1",
      "title": "战术名称",
      "description": "战术描述",
      "steps": ["步骤1", "步骤2", "步骤3"],
      "playerMoves": [
        {
          "playerId": "实际存在的球员ID（红方或蓝方）",
          "toX": 目标X坐标(0-100),
          "toY": 目标Y坐标(0-100)
        }
      ],
      "ballPasses": [
        {
          "fromPlayer": "传球球员ID",
          "toPlayer": "接球球员ID",
          "sequence": 传球顺序(1,2,3...)
        }
      ]
    }
  ]
}

重要要求：
1. 提供2-3个不同的战术选项
2. playerMoves中必须同时包含红方和蓝方球员的移动
   - 红方球员展示进攻移动
   - 蓝方球员展示防守移动或反应
3. ballPasses中包含传球路径（可选但推荐）
   - 展示球的传递顺序
   - 使用sequence标记传球顺序
4. playerId必须从上面列出的实际球员ID中选择
5. 坐标范围是0-100的百分比
6. 战术要符合篮球规则和实战逻辑
7. 展示完整的攻防对抗，让用户看到双方的互动
8. 必须返回有效的JSON格式，不要包含markdown代码块

示例（包含球员移动和传球）：
"playerMoves": [
  {"playerId": "a1", "toX": 50, "toY": 30},  // 红方1号移动
  {"playerId": "a2", "toX": 40, "toY": 25},  // 红方2号移动
  {"playerId": "b1", "toX": 48, "toY": 32},  // 蓝方1号跟防
  {"playerId": "b2", "toX": 38, "toY": 27}   // 蓝方2号协防
],
"ballPasses": [
  {"fromPlayer": "a1", "toPlayer": "a2", "sequence": 1},  // 第1次传球
  {"fromPlayer": "a2", "toPlayer": "a5", "sequence": 2}   // 第2次传球
]`;

    // 构建对话历史
    const conversationMessages = messages.map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }));

    // 调用 AI SDK
    const { text } = await generateText({
      model,
      system: systemPrompt,
      messages: conversationMessages,
      // temperature: 0.7,
      // maxRetries: 2,
    });

    console.log('AI Response:', text.substring(0, 200));

    // 解析 JSON 响应
    let parsedResponse;
    try {
      // 尝试提取 JSON（处理可能的 markdown 代码块）
      const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/\{[\s\S]*\}/);
      const jsonText = jsonMatch ? jsonMatch[1] || jsonMatch[0] : text;
      parsedResponse = JSON.parse(jsonText.trim());

      // 验证响应格式
      if (!parsedResponse.analysis || !Array.isArray(parsedResponse.strategies)) {
        throw new Error('Invalid response format');
      }
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      console.error('Raw text:', text);

      // 如果解析失败，返回一个默认响应
      const redPlayers = players.filter((p) => p.team === 'A');
      const bluePlayers = players.filter((p) => p.team === 'B');

      parsedResponse = {
        analysis: '抱歉，AI 响应格式有误。这是原始回复的摘要：' + text.substring(0, 200),
        strategies: [
          {
            id: 'fallback-1',
            title: '基础进攻战术',
            description: '通过传球和跑位创造得分机会，蓝方进行防守跟进',
            steps: [
              '红方保持良好的场上间距',
              '红方快速传球移动防守',
              '蓝方紧密跟防，限制空位',
              '红方寻找空位投篮机会',
              '双方积极抢篮板',
            ],
            playerMoves: [
              // 红方球员移动
              ...redPlayers.slice(0, 2).map((p, i) => ({
                playerId: p.id,
                toX: 40 + i * 20,
                toY: Math.max(20, p.y - 20),
              })),
              // 蓝方球员防守移动
              ...bluePlayers.slice(0, 2).map((p, i) => ({
                playerId: p.id,
                toX: 38 + i * 20,
                toY: Math.max(18, p.y - 18),
              })),
            ],
          },
        ],
      };
    }

    return new Response(JSON.stringify(parsedResponse), {
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json',
      },
    });
  } catch (error: any) {
    console.error('AI Chat Error:', error);
    return new Response(
      JSON.stringify({
        error: error.message || 'Failed to process request',
        analysis: '抱歉，AI 服务暂时不可用。请检查 API 配置。',
        strategies: [],
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  }
};
