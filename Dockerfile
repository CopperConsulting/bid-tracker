# Copper Bid Tracker — web export, served as a static site
# One image for both engines: build and run it with Docker or Podman
# (see README.md). No secrets, keys, or credentials in this image.
# The app ships in sample/demo mode unless EXPO_PUBLIC_BID_FEED_URL
# is set at build time (see README.md, "Live data vs. sample data").

FROM node:20-alpine AS build
WORKDIR /app
# Optional: bake a live feed URL into the export (sample/demo mode when unset).
ARG EXPO_PUBLIC_BID_FEED_URL
ENV EXPO_PUBLIC_BID_FEED_URL=$EXPO_PUBLIC_BID_FEED_URL
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npx expo export --platform web

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
