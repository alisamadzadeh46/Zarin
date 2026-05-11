"""WebSocket consumer pushing live gold prices to clients."""
import json
from channels.generic.websocket import AsyncJsonWebsocketConsumer


class GoldPriceConsumer(AsyncJsonWebsocketConsumer):
    GROUP = "gold_prices"

    async def connect(self):
        await self.channel_layer.group_add(self.GROUP, self.channel_name)
        await self.accept()
        await self.send_json({"event": "connected"})

    async def disconnect(self, code):
        await self.channel_layer.group_discard(self.GROUP, self.channel_name)

    # Receive from group
    async def price_tick(self, event):
        await self.send_json({"event": "price.tick", "data": event["data"]})
