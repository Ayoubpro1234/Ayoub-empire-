#!/usr/bin/env sh

# abort on errors
set -e

# build
npm run build

# navigate into the build output directory
cd dist

# place .nojekyll to bypass Jekyll processing
touch .nojekyll

git init
git checkout -b gh-pages
git add -A
git commit -m 'deploy'

# deploying to https://ayoubpro1234.github.io/ayoub-app
git push -f https://github.com/ayoubpro1234/ayoub-app.git gh-pages

cd -
