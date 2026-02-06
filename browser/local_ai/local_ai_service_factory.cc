// Copyright (c) 2025 The Brave Authors. All rights reserved.
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this file,
// You can obtain one at https://mozilla.org/MPL/2.0/.

#include "brave/browser/local_ai/local_ai_service_factory.h"

#include <memory>

#include "base/no_destructor.h"
#include "brave/components/local_ai/browser/local_ai_service.h"
#include "chrome/browser/profiles/profile.h"
#include "chrome/browser/profiles/profile_selections.h"

namespace local_ai {

// static
LocalAIServiceFactory* LocalAIServiceFactory::GetInstance() {
  static base::NoDestructor<LocalAIServiceFactory> instance;
  return instance.get();
}

// static
LocalAIService* LocalAIServiceFactory::GetForProfile(Profile* profile) {
  return static_cast<LocalAIService*>(
      GetInstance()->GetServiceForBrowserContext(profile, true));
}

LocalAIServiceFactory::LocalAIServiceFactory()
    : ProfileKeyedServiceFactory(
          "LocalAIService",
          ProfileSelections::BuildRedirectedInIncognito()) {}

LocalAIServiceFactory::~LocalAIServiceFactory() = default;

std::unique_ptr<KeyedService>
LocalAIServiceFactory::BuildServiceInstanceForBrowserContext(
    content::BrowserContext* context) const {
  return std::make_unique<LocalAIService>(context);
}

}  // namespace local_ai
