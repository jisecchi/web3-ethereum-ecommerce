#!/bin/bash

# =============================================================================
# restart-all.sh — Deploy automatizado completo
# =============================================================================
# 1. Detener procesos anteriores
# 2. Iniciar Anvil (blockchain local en puerto 8545)
# 3. Deploy EuroToken
# 4. Deploy Ecommerce (with EuroToken address)
# 5. Actualizar variables de entorno en las apps
# 6. Iniciar todas las aplicaciones:
#    - tokenPurchase   → http://localhost:6001
#    - paymentGateway  → http://localhost:6002
#    - adminApp        → http://localhost:6003
#    - customerApp     → http://localhost:6004
# =============================================================================

set -e

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

# Anvil's default Account 0
PRIVATE_KEY="0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80"
RPC_URL="http://localhost:8545"

echo "🔄 Restarting all services..."

# ── 1. Kill previous processes ──────────────────────────────────────────────
echo "🛑 Stopping previous processes..."
pkill -f "anvil" 2>/dev/null || true
pkill -f "next-server" 2>/dev/null || true
pkill -f "next dev" 2>/dev/null || true
# Give processes time to die
sleep 2

# ── 2. Start Anvil ─────────────────────────────────────────────────────────
echo "⛓️  Starting Anvil on port 8545..."
anvil --host 0.0.0.0 --port 8545 &
ANVIL_PID=$!
sleep 3

# Verify Anvil is running
if ! kill -0 $ANVIL_PID 2>/dev/null; then
  echo "❌ Failed to start Anvil"
  exit 1
fi
echo "✅ Anvil running (PID: $ANVIL_PID)"

# ── 3. Deploy EuroToken ────────────────────────────────────────────────────
echo "📦 Deploying EuroToken..."
cd "$ROOT_DIR/stablecoin/contracts"

EURO_OUTPUT=$(forge script script/DeployEuroToken.s.sol \
  --rpc-url "$RPC_URL" \
  --private-key "$PRIVATE_KEY" \
  --broadcast 2>&1)

# Extract deployed address from forge output
EUROTOKEN_ADDRESS=$(echo "$EURO_OUTPUT" | grep -oE "0x[a-fA-F0-9]{40}" | tail -1)

if [ -z "$EUROTOKEN_ADDRESS" ]; then
  echo "❌ Failed to extract EuroToken address"
  echo "$EURO_OUTPUT"
  exit 1
fi
echo "✅ EuroToken deployed at: $EUROTOKEN_ADDRESS"

# ── 4. Deploy Ecommerce ────────────────────────────────────────────────────
echo "📦 Deploying Ecommerce..."
cd "$ROOT_DIR/ecommerceContracts"

ECOM_OUTPUT=$(EUROTOKEN_ADDRESS="$EUROTOKEN_ADDRESS" forge script script/DeployEcommerce.s.sol \
  --rpc-url "$RPC_URL" \
  --private-key "$PRIVATE_KEY" \
  --broadcast 2>&1)

ECOMMERCE_ADDRESS=$(echo "$ECOM_OUTPUT" | grep -oE "0x[a-fA-F0-9]{40}" | tail -1)

if [ -z "$ECOMMERCE_ADDRESS" ]; then
  echo "❌ Failed to extract Ecommerce address"
  echo "$ECOM_OUTPUT"
  exit 1
fi
echo "✅ Ecommerce deployed at: $ECOMMERCE_ADDRESS"

# ── 5. Write .env.local files ──────────────────────────────────────────────
echo "📝 Writing environment files..."

# tokenPurchase
cat > "$ROOT_DIR/stablecoin/tokenPurchase/.env.local" <<EOF
NEXT_PUBLIC_EUROTOKEN_CONTRACT_ADDRESS=$EUROTOKEN_ADDRESS
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_placeholder
STRIPE_SECRET_KEY=sk_test_placeholder
OWNER_PRIVATE_KEY=$PRIVATE_KEY
EOF

# paymentGateway
cat > "$ROOT_DIR/stablecoin/paymentGateway/.env.local" <<EOF
NEXT_PUBLIC_EUROTOKEN_CONTRACT_ADDRESS=$EUROTOKEN_ADDRESS
NEXT_PUBLIC_ECOMMERCE_CONTRACT_ADDRESS=$ECOMMERCE_ADDRESS
EOF

# adminApp
cat > "$ROOT_DIR/adminApp/.env.local" <<EOF
NEXT_PUBLIC_EUROTOKEN_CONTRACT_ADDRESS=$EUROTOKEN_ADDRESS
NEXT_PUBLIC_ECOMMERCE_CONTRACT_ADDRESS=$ECOMMERCE_ADDRESS
EOF

# customerApp
cat > "$ROOT_DIR/customerApp/.env.local" <<EOF
NEXT_PUBLIC_EUROTOKEN_CONTRACT_ADDRESS=$EUROTOKEN_ADDRESS
NEXT_PUBLIC_ECOMMERCE_CONTRACT_ADDRESS=$ECOMMERCE_ADDRESS
EOF

echo "✅ Environment files written"

# ── 6. Start all applications ──────────────────────────────────────────────
echo "🚀 Starting applications..."

cd "$ROOT_DIR/stablecoin/tokenPurchase"
npx next dev -p 6001 &
echo "  → tokenPurchase on http://localhost:6001"

cd "$ROOT_DIR/stablecoin/paymentGateway"
npx next dev -p 6002 &
echo "  → paymentGateway on http://localhost:6002"

cd "$ROOT_DIR/adminApp"
npx next dev -p 6003 &
echo "  → adminApp on http://localhost:6003"

cd "$ROOT_DIR/customerApp"
npx next dev -p 6004 &
echo "  → customerApp on http://localhost:6004"

# ── Summary ─────────────────────────────────────────────────────────────────
echo ""
echo "============================================="
echo "  🎉 All services started!"
echo "============================================="
echo "  Anvil:          http://localhost:8545"
echo "  tokenPurchase:  http://localhost:6001"
echo "  paymentGateway: http://localhost:6002"
echo "  adminApp:       http://localhost:6003"
echo "  customerApp:    http://localhost:6004"
echo ""
echo "  EuroToken:  $EUROTOKEN_ADDRESS"
echo "  Ecommerce:  $ECOMMERCE_ADDRESS"
echo "============================================="
echo ""
echo "Press Ctrl+C to stop all services."

# Wait for background processes
wait
