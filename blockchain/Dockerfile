FROM node:20.17.0

WORKDIR /app

# copy package.json
COPY package*.json ./

# install dependencies
RUN npm install

# copy source code
COPY . .

EXPOSE 8545

CMD ["npx", "hardhat", "node"]