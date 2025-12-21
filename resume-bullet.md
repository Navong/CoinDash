## Crypto Dashboard (CoinDash) — Real-time Crypto Analytics SPA

- **Problem**: 분산된 거래소·데이터 소스로 인해 가격/포트폴리오/뉴스를 한 번에 보기 어렵고, 기존 대시보드는 느린 UI·API 레이트 리밋·세션 미유지로 실사용 가치가 낮았음.  
  **Solution**: React 19 + TypeScript + Vite 기반 단일 페이지 대시보드를 설계하고, Zustand 전역 스토어 + TanStack Query + TTL/LRU localStorage 캐시 + Clerk 메타데이터를 조합해 가격·코인·포트폴리오 상태를 중앙 집중화, Binance WebSocket mini-ticker를 `livePrices`에 실시간 반영.  
  **Result**: 일반 탐색 플로우에서 외부 API 호출량 **약 60–80% 절감**, 최초 로드 이후 페이지 전환 체감 속도는 **거의 즉시 응답 수준**, watchlist/portfolio가 **디바이스/브라우저를 넘어 지속**되도록 개선.

- **Problem**: 퍼블릭 대시보드는 DDoS·과도한 요청에 취약해 항상 켜두기 어렵고, 간단한 정적 호스팅만으로는 자원 고갈·서비스 중단 위험이 큼.  
  **Solution**: Docker + nginx로 배포 파이프라인을 구성하고, `limit_req`·`limit_conn` 기반 IP당 속도·동시 연결 제한, 정적 자산 장기 캐시, SPA 라우팅, Cloudflare Tunnel 연동으로 TLS·WAF·L3/L7 DDoS 방어를 엣지로 위임.  
  **Result**: synthetic 부하에서도 nginx가 **IP당 버스트·동시 연결을 안정적으로 제한**해 원 서버를 보호하고, 정적 자산은 주로 캐시에서 서빙되어 리소스 사용량 감소, Cloudflare 뒤에 배치해 **원본 포트 비공개 구조** 확보.

- **Problem**: WebSocket·세션 엣지 케이스를 고려하지 않은 클라이언트는 가격 불일치·UI 크래시·세션 방치 등으로 프로덕션에 쓰기 어렵다.  
  **Solution**: `useBinanceWebSocket` 훅으로 Binance mini-ticker를 구독·정규화해 Zustand `livePrices`에 반영하고, 방어적 JSON 파싱·재연결 처리·Vitest 기반 단위 테스트로 안정성을 확보; `ProtectedRoute` + `useSessionTimeout` 훅으로 Clerk 인증과 **비활성 시 자동 로그아웃(기본 15분)**을 구현.  
  **Result**: 급격한 시세 변동 중에도 **UI 크래시 없이 실시간 가격 갱신 유지**, 방치된 탭의 세션은 자동 만료되어 **세션 탈취·오픈 탭 리스크 감소**, 핵심 동작은 테스트로 회귀에 강하게 보호.


