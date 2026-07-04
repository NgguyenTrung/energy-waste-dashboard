"use client";

import { Amplify } from "aws-amplify";

Amplify.configure(
  {
    Auth: {
      Cognito: {
        userPoolId:
          "ap-southeast-1_OiGmvapoL",
        userPoolClientId:
          "42bod21u3a1g499u643mt056fm",
        loginWith: {
          email: true,
        },
      },
    },
  },
  {
    ssr: true,
  }
);

export default function ConfigureAmplifyClientSide() {
  return null;
}